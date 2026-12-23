import { modelError, resolveCubes } from './geometry.js';
import { previewTools, renderComponent } from './preview.js';

const PREFIX = 'data:image/png;base64,';
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_URL = PREFIX.length + Math.ceil(MAX_BYTES / 3) * 4;
const MAX_PIXELS = 4 * 1024 * 1024;
const LEGEND = { overlap: [128, 141, 160], missing: [255, 92, 108], extra: [52, 192, 255] };
const projectIds = new WeakMap();
const masks = new Map();
let loading;

export function resetReferences() {
    masks.clear();
    loading?.abort();
}

function project() {
    if (typeof Project === 'undefined' || !Project) throw modelError('NO_ACTIVE_PROJECT', '请先打开模型。');
    return Project;
}

function invalid() {
    throw modelError('INVALID_REFERENCE_PNG', '请提供有效的静态 PNG；不支持路径、远程 URL 或动图。');
}

function checkSize(bytes) {
    if (bytes > MAX_BYTES) throw modelError('REFERENCE_TOO_LARGE', 'PNG 文件不能超过 8 MiB。');
}

function fromUrl(url) {
    if (typeof url !== 'string' || !url.startsWith(PREFIX)) invalid();
    checkSize(Math.floor((url.length - PREFIX.length) / 4) * 3 - (url.endsWith('==') ? 2 : url.endsWith('=') ? 1 : 0));
    const encoded = url.slice(PREFIX.length);
    if (encoded.length % 4 || /[^a-zA-Z0-9+/=]/.test(encoded)) invalid();
    let binary;
    try { binary = atob(encoded); } catch { invalid(); }
    checkSize(binary.length);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

async function pickBytes(signal) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png';
    const file = await new Promise((resolve, reject) => {
        const cancel = () => reject(modelError('REFERENCE_CANCELLED', '已取消选择参考图。'));
        input.oncancel = cancel;
        input.onchange = () => input.files[0] ? resolve(input.files[0]) : cancel();
        signal.addEventListener('abort', cancel, { once: true });
        input.click();
    });
    checkSize(file.size);
    return new Uint8Array(await file.arrayBuffer());
}

function staticPng(bytes) {
    checkSize(bytes.length);
    const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    if (bytes.length < 45 || data.getUint32(0) !== 0x89504e47 || data.getUint32(4) !== 0x0d0a1a0a ||
        data.getUint32(8) !== 13 || data.getUint32(12) !== 0x49484452) invalid();
    const width = data.getUint32(16), height = data.getUint32(20);
    if (!width || !height) invalid();
    if (width > 4096 || height > 4096 || width * height > MAX_PIXELS) {
        throw modelError('REFERENCE_TOO_LARGE', '参考图单边最多 4096，总像素最多 4194304。');
    }
    // 仅把静态像素所需的块交给解码器，避免解压附加文本或颜色配置文件。
    const parts = [bytes.subarray(0, 33)];
    let hasData = false;
    for (let i = 33; i + 12 <= bytes.length;) {
        const end = i + 12 + data.getUint32(i);
        if (end > bytes.length || parts.length > 4096) invalid();
        const type = String.fromCharCode(...bytes.subarray(i + 4, i + 8));
        if (type === 'IEND') {
            if (!hasData || end !== bytes.length || end !== i + 12) invalid();
            parts.push(bytes.subarray(i, end));
            return { width, height, blob: new Blob(parts, { type: 'image/png' }) };
        }
        if (['IDAT', 'PLTE', 'tRNS'].includes(type)) {
            if (type === 'IDAT') hasData = true;
            parts.push(bytes.subarray(i, end));
        } else if (!/^[a-z][a-zA-Z]{3}$/.test(type) || ['acTL', 'fcTL', 'fdAT'].includes(type)) invalid();
        i = end;
    }
    invalid();
}

function context(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw modelError('REFERENCE_CANVAS_UNAVAILABLE', '无法创建轮廓画布。');
    return ctx;
}

async function decode(bytes) {
    const { width, height, blob } = staticPng(bytes);
    let bitmap;
    try {
        bitmap = await createImageBitmap(blob, { imageOrientation: 'none' });
    } catch { invalid(); }
    try {
        if (bitmap.width !== width || bitmap.height !== height) invalid();
        const ctx = context(width, height);
        ctx.drawImage(bitmap, 0, 0);
        return ctx.getImageData(0, 0, width, height);
    } finally { bitmap.close(); }
}

function silhouette({ width, height, data }, alphaThreshold, background, tolerance = 0) {
    const mask = new Uint8Array(width * height);
    let left = width, top = height, right = -1, bottom = -1, pixels = 0;
    for (let i = 0; i < mask.length; i++) {
        const p = i * 4;
        if (data[p + 3] < alphaThreshold) continue;
        if (background && Math.abs(data[p] - background[0]) <= tolerance && Math.abs(data[p + 1] - background[1]) <= tolerance &&
            Math.abs(data[p + 2] - background[2]) <= tolerance) continue;
        const x = i % width, y = Math.floor(i / width);
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
        mask[i] = 1;
        pixels++;
    }
    if (!pixels) throw modelError('EMPTY_SILHOUETTE', '未提取到前景，请检查透明度、背景色、容差和相机。白发白底建议改用透明 PNG。');
    return { mask, width, height, pixels, bounds: [left, top, right, bottom] };
}

async function setReference({ dataUrl, pickFile, alphaThreshold = 128, background, backgroundTolerance = 12 }, ctx) {
    const owner = project();
    if ((dataUrl !== undefined) === (pickFile === true)) invalid();
    if (loading) throw modelError('REFERENCE_BUSY', '正在读取另一张参考图。');
    const controller = new AbortController();
    loading = controller;
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(120000), ...(ctx?.signal ? [ctx.signal] : [])]);
    try {
        signal.throwIfAborted();
        const image = await decode(pickFile ? await pickBytes(signal) : fromUrl(dataUrl));
        signal.throwIfAborted();
        if (project() !== owner) throw modelError('REFERENCE_PROJECT_CHANGED', '读取期间工程已切换，请重新设置参考图。');
        const warnings = [];
        let rgb = background?.slice(1).match(/../g).map(hex => parseInt(hex, 16));
        if (!rgb && !image.data.some((value, i) => i % 4 === 3 && value < alphaThreshold)) {
            rgb = Array.from(image.data.slice(0, 3));
            warnings.push('未检测到透明背景，按左上角颜色去底，请确认该像素属于背景。');
        }
        if (rgb && Math.min(...rgb) >= 220) warnings.push('白发白底等浅色前景可能被去除，建议使用透明 PNG。');
        const { mask, ...info } = silhouette(image, alphaThreshold, rgb, backgroundTolerance);
        const referenceId = `reference-${crypto.randomUUID()}`;
        const metadata = { ...info, referenceId, alphaThreshold, backgroundRgb: rgb ?? null, backgroundTolerance, warnings };
        masks.delete(projectIds.get(owner));
        if (masks.size >= 4) masks.delete(masks.keys().next().value);
        projectIds.set(owner, referenceId);
        masks.set(referenceId, { mask, ...metadata });
        return metadata;
    } finally { loading = undefined; }
}

function lookup(id) {
    const current = projectIds.get(project());
    if (id !== undefined && (id !== current || !masks.has(id))) throw modelError('REFERENCE_NOT_FOUND', '参考图不属于当前工程或已失效。');
    return masks.get(current);
}

function normalize({ bounds: [x, y, right, bottom], width, mask }, size) {
    const w = right - x + 1, h = bottom - y + 1;
    const scale = size / Math.max(w, h);
    const cols = Math.max(1, Math.round(w * scale)), rows = Math.max(1, Math.round(h * scale));
    const dx = Math.floor((size - cols) / 2), dy = Math.floor((size - rows) / 2);
    const out = new Uint8Array(size * size);
    for (let row = 0; row < rows; row++) {
        const source = (y + Math.floor((row + 0.5) * h / rows)) * width + x;
        for (let col = 0; col < cols; col++) {
            out[(row + dy) * size + dx + col] = mask[source + Math.floor((col + 0.5) * w / cols)];
        }
    }
    if (!out.includes(1)) throw modelError('EMPTY_SILHOUETTE', '归一化后轮廓为空，请放大 size 或裁剪参考图。');
    return out;
}

function compare({ referenceId, targets, includeChildren, size = 512, view = 'front', customView, projection, fov, pose }) {
    const reference = lookup(referenceId);
    if (!reference) throw modelError('REFERENCE_NOT_FOUND', '请先为当前工程设置参考图。');
    const cubes = resolveCubes(targets, { includeChildren });
    const { cells, framing } = renderComponent(cubes, { view, customView, projection, fov, pose, layout: 'single',
        contextMode: 'isolate', transparent: true, width: size, height: size }, { captureCells: true });
    const model = silhouette(cells[0].canvas.getContext('2d').getImageData(0, 0, size, size), reference.alphaThreshold);
    const expected = normalize(reference, size), actual = normalize(model, size);
    const ctx = context(size, size);
    const heatmap = ctx.createImageData(size, size);
    let intersectionPixels = 0, missingPixels = 0, extraPixels = 0;
    for (let i = 0; i < expected.length; i++) {
        if (!expected[i] && !actual[i]) continue;
        if (expected[i] && actual[i]) intersectionPixels++;
        else if (expected[i]) missingPixels++;
        else extraPixels++;
        heatmap.data.set(expected[i] ? actual[i] ? LEGEND.overlap : LEGEND.missing : LEGEND.extra, 4 * i);
        heatmap.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(heatmap, 0, 0);
    const url = ctx.canvas.toDataURL('image/png');
    if (!url.startsWith(PREFIX)) throw modelError('REFERENCE_PNG_FAILED', '无法生成 PNG 热图。');
    const unionPixels = intersectionPixels + missingPixels + extraPixels;
    const warnings = [...reference.warnings];
    if (model.bounds.some((value, i) => value === (i < 2 ? 0 : size - 1))) warnings.push('模型轮廓触及画幅边缘，请检查机位裁切。');
    const report = { referenceId: reference.referenceId, targetIds: cubes.map(cube => cube.uuid), framing, pose: pose || 'viewport',
        normalization: 'centered_aspect_fit', size, referenceBounds: reference.bounds, modelBounds: model.bounds,
        iou: intersectionPixels / unionPixels, intersectionPixels, unionPixels, missingPixels, extraPixels,
        missingFractionOfReference: missingPixels / (intersectionPixels + missingPixels),
        extraFractionOfModel: extraPixels / (intersectionPixels + extraPixels), legend: LEGEND, warnings };
    return { content: [{ type: 'text', text: JSON.stringify(report) }, { type: 'image', mimeType: 'image/png', data: url.slice(PREFIX.length) }] };
}

export function referenceTools(z) {
    const preview = previewTools(z).find(tool => tool.name === 'preview_component');
    const { targets, includeChildren, view, customView, projection, fov, pose } = preview.parameters.shape;
    const referenceId = z.string().min(1).max(128).optional();
    return [
        {
            name: 'set_model_reference',
            description: '为当前工程暂存一个参考轮廓。二选一：静态 PNG dataUrl 或 pickFile:true 由作者选图。限 8 MiB、单边 4096、4194304 像素。优先透明图；不透明图默认以左上角颜色去底。',
            parameters: z.object({ dataUrl: z.string().max(MAX_URL).startsWith(PREFIX).optional(), pickFile: z.literal(true).optional(),
                alphaThreshold: z.number().int().min(1).max(255).optional().describe('参考图和模型均保留 alpha ≥ 此值的像素，默认 128。'),
                background: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
                backgroundTolerance: z.number().int().min(0).max(255).optional().describe('参考图去底各 RGB 通道容差，默认 12。') }).strict(),
            execute: setReference,
        },
        {
            name: 'compare_model_reference',
            description: '隔离 targets 或当前选择并按指定视角离屏渲染。轮廓各自裁边后等比居中，比较形状而非绝对大小、位置或配色。返回 IoU 和 PNG 热图：红缺失、蓝多出、灰重合。',
            parameters: z.object({ referenceId, targets, includeChildren, view, customView, projection, fov, pose,
                size: z.number().int().min(64).max(1024).optional() }).strict(), execute: compare,
        },
        {
            name: 'clear_model_reference', description: '清除当前工程的参考轮廓，不修改模型。',
            parameters: z.object({ referenceId }).strict(),
            execute({ referenceId }) {
                const ref = lookup(referenceId);
                return { cleared: !!ref && masks.delete(ref.referenceId) };
            },
        },
    ];
}
