import { geometryFor, modelError, resolveCube, resolveCubes } from './geometry.js';
import { checkProject, projectParameters, runTransaction } from './transaction.js';
import { canWriteBitmap, createUvReader, cubeFaceRecords, meshFaceRecords, pixelBounds, updateBitmap, verifyBitmapBase } from './uv.js';

const FACES = ['north', 'south', 'east', 'west', 'up', 'down'];
const snapshots = new WeakMap();
const versions = new WeakMap();
let sequence = Date.now() * 1000;

function textureVersion(layouts, records) {
    const ids = layouts.map(({ metrics, bitmap }) => {
        const { texture, width, height, uvWidth, uvHeight, source } = metrics;
        const previous = snapshots.get(texture);
        const size = [width, height, uvWidth, uvHeight].join('/');
        if (previous && previous.source === source && previous.size === size &&
            previous.data.every((value, index) => value === bitmap.data[index])) return previous.id;
        const id = ++sequence;
        snapshots.set(texture, { id, size, source, data: bitmap.data });
        return id;
    });
    // 选区和贴图绑定可在工程修订号不变时切换。
    const scope = records.map(({ cube, key, texture, uv, rotation }) => [cube.uuid, key, texture.uuid, uv, rotation]);
    const signature = JSON.stringify([ids, scope]);
    if (!versions.has(Project)) versions.set(Project, new Map());
    const cache = versions.get(Project);
    if (!cache.has(signature)) {
        if (cache.size >= 32) cache.delete(cache.keys().next().value);
        cache.set(signature, `face-${++sequence}`);
    }
    return cache.get(signature);
}

function mapping({ rect, rotation, uv, metrics, turned }) {
    if (!rect || rotation % 90 !== 0 || !Number.isFinite(rotation) || !rect.every(Number.isInteger) ||
        rect[0] < 0 || rect[1] < 0 || rect[2] > metrics.width || rect[3] > metrics.height) {
        throw modelError('INVALID_FACE_UV', '需要图集内非空、物理纹素对齐的 UV 和直角旋转。');
    }
    const [left, top, right, bottom] = rect;
    const w = right - left, h = bottom - top;
    return {
        width: turned ? h : w, height: turned ? w : h,
        index(x, y) {
            let u = x, v = y;
            if (rotation === 90) [u, v] = [y, h - 1 - x];
            if (rotation === 180) [u, v] = [w - 1 - x, h - 1 - y];
            if (rotation === 270) [u, v] = [w - 1 - y, x];
            const column = uv[0] > uv[2] ? right - 1 - u : left + u;
            const row = uv[1] > uv[3] ? bottom - 1 - v : top + v;
            return row * metrics.width + column;
        },
    };
}

function readGrid(grid, data) {
    if (grid.width * grid.height > 65536) throw modelError('GRID_TOO_LARGE', '读取上限为 65536 个纹素。');
    const symbols = new Map();
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const rows = [];
    for (let y = 0; y < grid.height; y++) {
        let row = '';
        for (let x = 0; x < grid.width; x++) {
            const i = grid.index(x, y) * 4;
            if (!data[i + 3]) { row += '.'; continue; }
            const hex = '#' + Array.from(data.subarray(i, i + 4), n => n.toString(16).padStart(2, '0')).join('');
            if (!symbols.has(hex)) symbols.set(hex, alphabet[symbols.size] ?? String.fromCodePoint(0x20000 + symbols.size));
            row += symbols.get(hex);
        }
        rows.push(row);
    }
    return { rows, palette: Object.fromEntries([...symbols].map(([hex, symbol]) => [symbol, hex])) };
}

function paint(args, grid, set) {
    const { x = 0, y = 0 } = args;
    const rows = args.rows.map(row => Array.from(row));
    const width = rows[0]?.length;
    if (!width || rows.some(row => row.length !== width) || ![x, y].every(n => Number.isSafeInteger(n) && n >= 0) ||
        x + width > grid.width || y + rows.length > grid.height) {
        throw modelError('INVALID_GRID', '矩阵需等宽，且不得超出面局部纹素范围。');
    }
    const colors = new Map();
    for (const [symbol, hex] of Object.entries(args.palette)) {
        if (Array.from(symbol).length !== 1 || symbol === '.' || !/^#[\da-f]{6}([\da-f]{2})?$/i.test(hex)) {
            throw modelError('INVALID_PALETTE', '调色板键为单字符（不含 .），颜色为 #RRGGBB 或 #RRGGBBAA。');
        }
        const rgba = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
        if (rgba.length === 3) rgba.push(255);
        colors.set(symbol, rgba);
    }
    rows.forEach((row, dy) => row.forEach((symbol, dx) => {
        if (symbol === '.') return;
        const rgba = colors.get(symbol);
        if (!rgba) throw modelError('INVALID_PALETTE', `调色板缺少字符 ${symbol}。`);
        if (rgba[3]) set(grid.index(x + dx, y + dy), rgba);
    }));
}

function shade({ levels = 4, strength = 0.35 }, normal, light, grid, data, set) {
    const level = Math.round((normal.dot(light) + 1) / 2 * (levels - 1));
    const gain = 1 - strength * (1 - level / (levels - 1));
    if (!Number.isFinite(gain)) throw modelError('INVALID_LIGHT', '法线或光照无效。');
    for (let y = 0; y < grid.height; y++) {
        for (let x = 0; x < grid.width; x++) {
            const index = grid.index(x, y), i = index * 4;
            if (!data[i + 3]) continue;
            set(index, [Math.round(data[i] * gain), Math.round(data[i + 1] * gain), Math.round(data[i + 2] * gain), data[i + 3]]);
        }
    }
    return { level, gain };
}

function guardSharing(layouts, records) {
    for (const { texture, rect, key, cube } of records) {
        const layout = layouts.get(texture);
        if (!layout?.changedPixels || !rect) continue;
        const [left, top, right, bottom] = pixelBounds(rect);
        const { width, height } = layout.metrics;
        for (let y = Math.max(0, top); y < Math.min(height, bottom); y++) {
            for (let x = Math.max(0, left); x < Math.min(width, right); x++) {
                const index = y * width + x;
                if (layout.mask[index] && ++layout.mask[index] > 2) {
                    throw modelError('SHARED_FACE_PIXEL', '目标纹素被多个面使用，请先分配独立 UV。', { cubeId: cube.uuid, face: key, x, y });
                }
            }
        }
    }
}

function facePng(grid, data) {
    const { width, height } = grid;
    if (width * height > 65536) throw modelError('GRID_TOO_LARGE', '面图预览上限为 65536 个纹素。');
    const image = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = grid.index(x, y) * 4;
            image.set(data.subarray(i, i + 4), (y * width + x) * 4);
        }
    }
    return encode(width, height, image).source;
}

function encode(width, height, pixels, layout) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    const image = context.createImageData(width, height);
    image.data.set(pixels);
    context.putImageData(image, 0, 0);
    if (layout && context.getImageData(0, 0, width, height).data.some((value, i) => !layout.mask[i >> 2] && value !== layout.bitmap.data[i])) {
        throw modelError('UNAUTHORIZED_PIXEL_CHANGE', '画布转换影响计划外纹素。');
    }
    const source = canvas.toDataURL('image/png');
    if (!source.startsWith('data:image/png;base64,')) throw modelError('BITMAP_PREPARE_FAILED', '无法导出贴图。');
    return { canvas, source, layout };
}

function execute(type, args) {
    const read = type === 'get_face_grid', shading = type === 'shade_model_base';
    const commit = !read && args.previewOnly === false;
    if (commit && (!args.projectId || args.expectedRevision === undefined || !args.expectedTextureVersion)) {
        throw modelError('PAINT_GUARD_REQUIRED', '提交需 projectId、expectedRevision 及读取或预览返回的 expectedTextureVersion。');
    }
    const state = checkProject(args);
    if (shading && args.all === true && args.targets !== undefined) {
        throw modelError('INVALID_PAINT_SCOPE', 'all:true 与 targets 不可同时指定。');
    }
    const reader = createUvReader();
    const selected = new Set(shading ? resolveCubes(args.targets, { all: args.all === true }) : [resolveCube(args.target)]);
    if (!read) {
        for (const cube of selected) {
            for (let node = cube; node && node !== 'root'; node = node.parent) {
                if (node.locked) throw modelError('TARGET_LOCKED', '目标方块或祖先骨骼已锁定。', { id: node.uuid });
            }
        }
    }
    const all = cubeFaceRecords(Cube.all, reader, false);
    const records = all.filter(r => selected.has(r.cube) && (shading ? !args.faces || args.faces.includes(r.key) : args.face === r.key));
    if (!records.length) throw modelError('NO_PAINT_FACE', '找不到启用的目标面。');
    const layouts = new Map();
    for (const record of records) {
        const { metrics, texture, cube } = record;
        if (!metrics || metrics.frames !== 1 || !Texture.all.includes(texture)) throw modelError('INVALID_TEXTURE', '需要已加载的单帧贴图。');
        if (!read && (texture.locked || !canWriteBitmap(metrics))) {
            throw modelError('BITMAP_READ_ONLY', '拒绝修改锁定对象、外链或分层贴图。');
        }
        record.grid = mapping(record);
        if (layouts.has(texture)) continue;
        const bitmap = reader.bitmap(metrics);
        if (!bitmap) throw modelError('BITMAP_UNREADABLE', '无法读取贴图像素。');
        layouts.set(texture, { metrics, bitmap, changedPixels: 0 });
    }
    const list = [...layouts.values()];
    const version = textureVersion(list, records);
    if (args.expectedTextureVersion !== undefined && args.expectedTextureVersion !== version) {
        throw modelError('TEXTURE_VERSION_CONFLICT', '贴图或操作范围已改变，请重新读取或预览。');
    }
    const result = { ok: true, ...state, textureVersion: version };
    if (read) {
        const { grid, cube, key, texture, uv, rotation, rect } = records[0];
        return { ...result, cubeId: cube.uuid, face: key, textureId: texture.uuid, uv, rotation, rect,
            width: grid.width, height: grid.height, ...readGrid(grid, list[0].bitmap.data) };
    }
    const light = shading && new THREE.Vector3(...(args.light ?? [-1, 2, -1])).normalize();
    if (shading && !light.lengthSq()) throw modelError('INVALID_LIGHT', '请提供非零光源方向。');
    const geometry = new Map();
    const faces = records.map(({ cube, key, grid, texture }) => {
        const layout = layouts.get(texture), data = layout.bitmap.data;
        const set = (index, color) => {
            const i = index * 4;
            if (color.every((value, channel) => data[i + channel] === value)) return;
            layout.output ??= data.slice();
            layout.mask ??= new Uint8Array(data.length / 4);
            layout.output.set(color, i);
            layout.mask[index] = 1;
            layout.changedPixels++;
        };
        const report = { cubeId: cube.uuid, face: key, textureId: texture.uuid, width: grid.width, height: grid.height };
        if (!shading) paint(args, grid, set);
        else {
            if (!geometry.has(cube)) geometry.set(cube, geometryFor(cube, { pose: 'edit' }).faces);
            const { normal } = geometry.get(cube).find(face => face.id === key);
            Object.assign(report, shade(args, normal, light, grid, data, set));
        }
        return report;
    });
    guardSharing(layouts, [...all, ...meshFaceRecords(reader)]);
    const changed = list.filter(layout => layout.changedPixels);
    const changedPixels = changed.reduce((sum, layout) => sum + layout.changedPixels, 0);
    const preview = { ...result, applied: false, faces, changedPixels };
    if (!commit && !shading && args.visualize) {
        const { bitmap, output } = list[0];
        const images = [bitmap.data, output ?? bitmap.data].map(data => ({ type: 'image', mimeType: 'image/png',
            data: facePng(records[0].grid, data).slice('data:image/png;base64,'.length) }));
        return { content: [{ type: 'text', text: JSON.stringify(preview) }, ...images] };
    }
    if (!commit || !changed.length) return preview;
    const updates = changed.map(layout => encode(layout.metrics.width, layout.metrics.height, layout.output, layout));
    runTransaction(shading ? '模型基础着色' : '面局部绘画', {
        projectId: state.projectId, expectedRevision: state.revision, modes: ['edit', 'paint'], bitmap: true,
        textures: changed.map(layout => layout.metrics.texture), operation: { ...args, type },
    }, () => {
        list.forEach(verifyBitmapBase);
        updates.forEach(updateBitmap);
        globalThis.UVEditor?.loadData?.();
    });
    return { ok: true, ...checkProject({ projectId: state.projectId }), applied: true, faces, changedPixels, baseTextureVersion: version };
}

export function facePaintTools(z) {
    const face = z.enum(FACES);
    const single = { target: z.string().min(1), face };
    const write = { ...projectParameters(z), previewOnly: z.boolean().optional(),
        expectedTextureVersion: z.string().min(1).optional().describe('提交必填，复制同一范围读取或预览返回的 textureVersion。') };
    const offset = z.number().int().nonnegative().optional();
    const axis = z.number().finite();
    return [{
        name: 'get_face_grid', description: '按面局部从左上到右下读取真实纹素矩阵、调色板和纹理版本，点号表示透明。',
        parameters: z.object({ ...projectParameters(z), ...single }),
    }, {
        name: 'paint_face_grid', description: '按面局部物理纹素绘制等宽字符矩阵，x/y 默认 0，点号和全透明色跳过。默认只预览，拒绝共享覆盖。',
        parameters: z.object({ ...write, ...single, x: offset, y: offset, rows: z.array(z.string().min(1).max(8192)).min(1).max(8192),
            visualize: z.boolean().optional().describe('仅预览时追加局部绘制前、后两张 PNG，最多 65536 纹素。'),
            palette: z.record(z.string(), z.string().regex(/^#[\da-f]{6}([\da-f]{2})?$/i)) }),
    }, {
        name: 'shade_model_base', description: '对指定方块或骨骼（默认选区）按编辑姿态世界法线分级着色，light 指向光源，保留透明度。默认只预览。',
        parameters: z.object({ ...write, targets: z.array(z.string().min(1)).min(1).max(500).optional(), all: z.boolean().optional(),
            faces: z.array(face).min(1).max(6).optional(), light: z.tuple([axis, axis, axis]).optional(),
            levels: z.number().int().min(2).max(8).optional(), strength: z.number().min(0).max(1).optional() }),
    }].map(tool => ({ ...tool, execute: args => execute(tool.name, args) }));
}
