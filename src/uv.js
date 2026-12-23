import { modelError, resolveCube, resolveCubes } from './geometry.js';
import { checkProject, projectParameters, runTransaction } from './transaction.js';

const FACE_AXES = { north: [0, 1], south: [0, 1], east: [2, 1], west: [2, 1], up: [0, 2], down: [0, 2] };
const FACE_KEYS = Object.keys(FACE_AXES);
const STYLE_ROLES = ['body', 'solid_fill', 'decoration', 'pattern_overlay', 'transparent_sheet', 'trim', 'hair_tip', 'eye_highlight'];
const STYLE_VERSION = 1;
const MAX_STYLE_GAP = 64;
const EPSILON = 1e-7;
const MAX_GROWN_SIZE = 4096;
const pendingImages = new WeakMap();
const appliedPlans = new WeakMap();

export function uvStylePolicySchema(z) {
    const axisDensity = z.tuple([z.number().finite().positive().nullable(), z.number().finite().positive().nullable()]);
    const roleDensity = z.object({ density: axisDensity, byFace: z.record(z.enum(FACE_KEYS), axisDensity) });
    const profile = z.object({
        schemaVersion: z.literal(STYLE_VERSION), profileId: z.string().min(1), mainDensity: axisDensity,
        roleDensities: z.record(z.enum(STYLE_ROLES), roleDensity), padding: z.number().int().min(0).max(MAX_STYLE_GAP).nullable(),
    }).passthrough();
    return z.object({
        mode: z.literal('inherit_author_style'), reference: z.string().min(1).optional(), profile: profile.optional(),
        role: z.enum(STYLE_ROLES).optional(), independent: z.boolean().optional(), copyPixels: z.boolean().optional(),
        allowGrowth: z.boolean().optional(),
    });
}

export function resolveUvStyleReference(policy, fallbackCube) {
    return policy?.reference ? resolveCube(policy.reference) : fallbackCube;
}

function positive(value) {
    return Number.isFinite(value) && value > EPSILON;
}

function snap(value) {
    return Math.abs(value - Math.round(value)) < EPSILON ? Math.round(value) : value;
}

function projectCubes() {
    return globalThis.Cube?.all ?? [];
}

function faceTexture(face) {
    if (!face || face.texture === null) return null;
    const texture = face.getTexture?.();
    return texture && typeof texture === 'object' ? texture : null;
}

function forcedTexture(cube, parent = cube.parent) {
    if (Format.per_group_texture && parent?.texture) {
        return globalThis.Texture?.all.find(texture => texture.uuid === parent.texture) ?? null;
    }
    return Format.single_texture ? globalThis.Texture?.getDefault?.() ?? null : null;
}

function textureMetrics(texture) {
    if (!texture || texture.error) return null;
    let pending = pendingImages.get(texture);
    if (pending && pending.source !== texture.source) {
        pendingImages.delete(texture);
        pending = null;
    }
    const width = pending?.canvas.width ?? texture.width;
    const imageHeight = pending?.canvas.height ?? texture.height;
    const frames = pending ? 1 : texture.frameCount || 1;
    const height = imageHeight / frames;
    const uvWidth = texture.getUVWidth();
    const uvHeight = texture.getUVHeight();
    if (![width, height, imageHeight, frames].every(value => Number.isSafeInteger(value) && value > 0) ||
        ![uvWidth, uvHeight].every(positive)) return null;
    return { texture, width, height, imageHeight, frames, uvWidth, uvHeight, scale: [width / uvWidth, height / uvHeight], pending,
        source: texture.source };
}

function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

function readBitmap(metrics) {
    const { texture, width, imageHeight, pending } = metrics;
    if (!pending && texture.img?.complete === false) return null;
    const canvas = pending?.canvas ?? texture.canvas;
    if (canvas?.width === width && canvas.height === imageHeight) {
        return canvas.getContext('2d')?.getImageData(0, 0, width, imageHeight) ?? null;
    }
    const img = texture.img;
    if (img?.naturalWidth !== width || img.naturalHeight !== imageHeight || img.complete === false) return null;
    const context = makeCanvas(width, imageHeight).getContext('2d');
    if (!context) return null;
    context.drawImage(img, 0, 0);
    return context.getImageData(0, 0, width, imageHeight);
}

function createUvReader({ classifyTransparency = false } = {}) {
    const metricsByTexture = new Map();
    const bitmaps = new Map();
    const samples = new Map();
    return {
        metrics(texture) {
            if (!metricsByTexture.has(texture)) metricsByTexture.set(texture, textureMetrics(texture));
            return metricsByTexture.get(texture);
        },
        bitmap(metrics) {
            if (!bitmaps.has(metrics)) {
                let bitmap = null;
                try {
                    bitmap = readBitmap(metrics);
                } catch {
                    // 外链跨域或尚未加载时，仍可查看 UV 几何，也可规划直接共享。
                }
                bitmaps.set(metrics, bitmap);
            }
            return bitmaps.get(metrics);
        },
        sample(metrics, rect) {
            if (!insideAtlas(rect, metrics)) return { kind: 'unknown' };
            const bounds = pixelBounds(rect);
            if (!samples.has(metrics)) samples.set(metrics, new Map());
            const byBounds = samples.get(metrics);
            const key = bounds.join(',');
            if (!byBounds.has(key)) byBounds.set(key, classifyPixels(this.bitmap(metrics), metrics, bounds, classifyTransparency));
            return byBounds.get(key);
        },
    };
}

function classifyPixels(bitmap, { width, height, frames }, [left, top, right, bottom], classifyTransparency) {
    if (!bitmap) return { kind: 'unknown' };
    const { data } = bitmap;
    let firstVisibleColor = null;
    let sameAcrossFrames = true;
    let pattern = false;
    let hasTransparency = false;
    for (let frame = 0; frame < frames; frame++) {
        let color = null;
        let transparent = false;
        for (let y = top + frame * height; y < bottom + frame * height; y++) {
            for (let x = left; x < right; x++) {
                const i = (y * width + x) * 4;
                hasTransparency ||= data[i + 3] < 255;
                if (!data[i + 3]) {
                    pattern ||= Boolean(color);
                    transparent = true;
                } else {
                    color ??= Array.from(data.subarray(i, i + 4));
                    pattern ||= transparent || color[0] !== data[i] || color[1] !== data[i + 1] || color[2] !== data[i + 2] || color[3] !== data[i + 3];
                }
                if (pattern && (!classifyTransparency || hasTransparency)) return { kind: 'pattern', hasTransparency };
            }
        }
        if (color) firstVisibleColor ??= color;
        if (!color || firstVisibleColor.some((channel, index) => channel !== color[index])) sameAcrossFrames = false;
    }
    if (pattern) return { kind: 'pattern', hasTransparency };
    if (!firstVisibleColor) return { kind: 'blank', hasTransparency };
    // 仅随动画帧变色的纯色区域不代表空间像素密度。
    return { kind: 'solid', color: sameAcrossFrames ? firstVisibleColor : undefined, hasTransparency };
}

function cubeDimensions(cube) {
    const size = cube.size?.();
    return [0, 1, 2].map(axis => {
        const extent = size?.[axis] ?? (cube.to?.[axis] - cube.from?.[axis]);
        return Math.abs((extent + 2 * (cube.inflate ?? 0)) * (cube.stretch?.[axis] ?? 1));
    });
}

function boxFaceUvs(cube) {
    const [x, y, z] = (cube.size?.() ?? cube.to.map((value, index) => value - cube.from[index])).map(value =>
        Format.box_uv_float_size === true ? value : Math.floor(value + EPSILON));
    const [u, v] = cube.uv_offset ?? [0, 0];
    // 按原生盒式展开保留 top/bottom 的反向端点及 east/west 的换位。
    const faces = {
        east: [0, z, z, z + y], west: [z + x, z, 2 * z + x, z + y],
        north: [z, z, z + x, z + y], south: [2 * z + x, z, 2 * z + 2 * x, z + y],
        up: [z + x, z, z, 0], down: [z + 2 * x, 0, z + x, z],
    };
    if (cube.mirror_uv) [faces.east, faces.west] = [faces.west, faces.east];
    for (const uv of Object.values(faces)) {
        if (cube.mirror_uv) [uv[0], uv[2]] = [uv[2], uv[0]];
        for (let i = 0; i < 4; i++) uv[i] += i % 2 ? v : u;
    }
    return faces;
}

function validUv(uv) {
    return Array.isArray(uv) && uv.length === 4 && uv.every(Number.isFinite);
}

function continuousRect(uv, [sx, sy]) {
    if (!validUv(uv)) return null;
    const rect = [Math.min(uv[0], uv[2]) * sx, Math.min(uv[1], uv[3]) * sy,
        Math.max(uv[0], uv[2]) * sx, Math.max(uv[1], uv[3]) * sy].map(snap);
    return rect.every(Number.isFinite) && rect[2] > rect[0] && rect[3] > rect[1] ? rect : null;
}

function pixelBounds(rect) {
    return [Math.floor(rect[0]), Math.floor(rect[1]), Math.ceil(rect[2]), Math.ceil(rect[3])];
}

function insideAtlas(rect, { width, height }) {
    return rect && rect[0] >= 0 && rect[1] >= 0 && rect[2] <= width && rect[3] <= height;
}

function faceRecord(cube, key, boxUvs, dimensions, reader, classify = true) {
    const face = cube.faces?.[key];
    if (!face || face.texture === null) return null;
    const uv = boxUvs?.[key] ?? face.uv;
    const texture = faceTexture(face);
    const metrics = reader.metrics(texture);
    const rect = metrics && continuousRect(uv, metrics.scale);
    const rotation = ((face.rotation ?? 0) % 360 + 360) % 360;
    const turned = rotation === 90 || rotation === 270;
    const geometry = FACE_AXES[key].map(axis => dimensions[axis]);
    const record = { cube, key, texture, metrics, uv, rect, rotation, turned, geometry, dimensions };
    if (validUv(uv) && geometry.every(positive)) {
        const logical = [Math.abs(uv[2] - uv[0]), Math.abs(uv[3] - uv[1])];
        if (turned) logical.reverse();
        if (logical.every(value => Number.isFinite(value) && value > 0)) record.logicalDensity = logical.map((value, axis) => value / geometry[axis]);
        if (rect) {
            const physical = [rect[2] - rect[0], rect[3] - rect[1]];
            if (turned) physical.reverse();
            record.physicalDensity = physical.map((value, axis) => value / geometry[axis]);
            record.physicalSize = physical;
        }
    }
    if (rect && classify) record.sample = reader.sample(metrics, rect);
    record.decoration = cube.decoration === true || cube.isDecoration === true || dimensions.every(value => value <= 1 + EPSILON);
    return record;
}

function cubeFaceRecords(cubes, reader, classify = true) {
    return cubes.flatMap(cube => {
        const boxUvs = cube.box_uv ? boxFaceUvs(cube) : null;
        const dimensions = cubeDimensions(cube);
        return FACE_KEYS.map(key => faceRecord(cube, key, boxUvs, dimensions, reader, classify)).filter(Boolean);
    });
}

function axisStatistics(values) {
    if (!values.length) return { median: null, min: null, max: null, samples: 0 };
    values.sort((a, b) => a - b);
    const i = Math.floor(values.length / 2);
    const median = values.length % 2 ? values[i] : (values[i - 1] + values[i]) / 2;
    return { median, min: values[0], max: values.at(-1), samples: values.length };
}

function densityReference(records, excludeDecorations = true) {
    const eligible = records.filter(record => record.logicalDensity && record.physicalDensity && record.sample?.kind === 'pattern' && record.rotation % 90 === 0 &&
        (!excludeDecorations || !record.decoration));
    const axes = [0, 1].map(axis => {
        // 恰好一像素的小面无法反推出量化前的密度。
        const records = eligible.filter(record => record.physicalSize[axis] > 1 + EPSILON || record.geometry[axis] >= 1);
        return {
            logical: axisStatistics(records.map(record => record.logicalDensity[axis])),
            physical: axisStatistics(records.map(record => record.physicalDensity[axis])),
        };
    });
    return {
        logical: axes.map(axis => axis.logical.median), physical: axes.map(axis => axis.physical.median),
        axes, sampleCount: eligible.length,
    };
}

function styleRole(record, excludeDecorations = true, target = record.cube) {
    const dimensions = target === record.cube ? record.dimensions : cubeDimensions(target);
    const declared = (target === record.cube ? record.roleHint : undefined) ?? target.uvStyleRole;
    if (STYLE_ROLES.includes(declared) && (excludeDecorations || declared !== 'decoration')) return declared;
    const kind = record.sample?.kind;
    if (record.sample?.hasTransparency && Math.min(...dimensions) <= 0.04 * Math.max(...dimensions)) {
        return 'transparent_sheet';
    }
    if (kind === 'solid') return 'solid_fill';
    const decoration = target.decoration === true || target.isDecoration === true || dimensions.every(value => value <= 1 + EPSILON);
    return excludeDecorations && decoration ? 'decoration' : 'body';
}

function uniqueDensityRecords(records) {
    // 相同图集区域上的重复方块不应压过另一份独立图案。
    const seen = new Set();
    return records.filter(record => {
        if (!record.rect || !record.physicalDensity) return false;
        const key = `${record.texture.uuid}/${record.rect}/${record.physicalDensity}/${record.logicalDensity}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function bodyDensity(records, excludeDecorations) {
    return densityReference(uniqueDensityRecords(records.filter(record => styleRole(record, excludeDecorations) === 'body')), false);
}

function meshFaceRecords(reader) {
    const records = [];
    for (const mesh of globalThis.Mesh?.all ?? []) {
        for (const [key, face] of Object.entries(mesh.faces ?? {})) {
            const texture = faceTexture(face);
            const metrics = reader.metrics(texture);
            if (!metrics) continue;
            const points = (face.vertices ?? Object.keys(face.uv ?? {})).map(vertex => face.uv?.[vertex])
                .filter(uv => Number.isFinite(uv?.[0]) && Number.isFinite(uv[1]));
            if (points.length < 2) continue;
            const u = points.map(point => point[0]), v = points.map(point => point[1]);
            const uv = [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)];
            const rect = continuousRect(uv, metrics.scale);
            if (rect) records.push({ cube: mesh, key, texture, metrics, uv, rect, mesh: true });
        }
    }
    return records;
}

function overlaps(a, b, padding = 0) {
    return a[0] < b[2] + padding && a[2] + padding > b[0] && a[1] < b[3] + padding && a[3] + padding > b[1];
}

function occupancyMask(width, height, rects, bitmap, metrics) {
    const stride = width + 1;
    const sums = new Int32Array(stride * (height + 1));
    const columns = new Int32Array(stride);
    const lastRow = new Int32Array(stride);
    // 差分标记矩形，再累积成积分图。查询任何搜索窗口只需检查四个角。
    for (const rect of rects) {
        const x = Math.max(0, rect[0]), y = Math.max(0, rect[1]);
        const right = Math.min(width, rect[2]), bottom = Math.min(height, rect[3]);
        if (x >= right || y >= bottom) continue;
        sums[y * stride + x]++;
        sums[y * stride + right]--;
        sums[bottom * stride + x]--;
        sums[bottom * stride + right]++;
    }
    const data = bitmap?.data;
    for (let y = 0; y <= height; y++) {
        let active = 0, total = 0;
        const row = y * stride;
        for (let x = 0; x <= width; x++) {
            const index = row + x;
            columns[x] += sums[index];
            sums[index] = y ? sums[index - stride] + lastRow[x] : 0;
            lastRow[x] = total;
            active += columns[x];
            if (x === width || y === height) continue;
            let painted = false;
            if (!active && data && x < metrics.width && y < metrics.height) {
                for (let frame = 0; frame < metrics.frames && !painted; frame++) {
                    painted = Boolean(data[((y + frame * metrics.height) * metrics.width + x) * 4 + 3]);
                }
            }
            if (active || painted) total++;
        }
    }
    return (left, top, right, bottom) => {
        left = Math.max(0, left);
        top = Math.max(0, top);
        right = Math.min(width, right);
        bottom = Math.min(height, bottom);
        return sums[bottom * stride + right] - sums[top * stride + right] - sums[bottom * stride + left] + sums[top * stride + left];
    };
}

function placeFaces(requests, width, height, rects, bitmap, metrics, options) {
    const { padding, region } = options;
    const startX = region?.x ?? 0, startY = region?.y ?? 0;
    const endX = Math.min(width, region ? region.x + region.width : width);
    const endY = Math.min(height, region ? region.y + region.height : height);
    if (requests.some(request => request.width > endX - startX || request.height > endY - startY)) return null;
    const countOccupied = occupancyMask(width, height, rects, bitmap, metrics);
    const placed = [];
    for (const request of requests) {
        let rect = null;
        for (let y = startY; !rect && y + request.height <= endY; y++) {
            for (let x = startX; x + request.width <= endX;) {
                const candidate = [x, y, x + request.width, y + request.height];
                const [left, top, right, bottom] = [x - padding, y - padding, candidate[2] + padding, candidate[3] + padding];
                const collision = placed.find(item => overlaps(candidate, item.rect, padding));
                if (collision) {
                    x = collision.rect[2] + padding;
                } else if (countOccupied(left, top, right, bottom)) {
                    // 找到窗口内第一个被占用的列，跳过仍会撞到该列的起点。
                    let low = Math.max(0, left), high = Math.min(width, right) - 1;
                    while (low < high) {
                        const middle = Math.floor((low + high) / 2);
                        if (countOccupied(left, top, middle + 1, bottom)) high = middle;
                        else low = middle + 1;
                    }
                    x = low + padding + 1;
                } else {
                    rect = candidate;
                    break;
                }
            }
        }
        if (!rect) return null;
        placed.push({ request, rect });
    }
    return placed;
}

function hasLayers(texture) {
    return Boolean(texture.layers_enabled || texture.layers?.length);
}

function canWriteBitmap(metrics) {
    const { texture, frames } = metrics;
    return frames === 1 && !hasLayers(texture) && texture.mode !== 'link' && texture.internal !== false &&
        typeof texture.updateSource === 'function';
}

function canGrowAtlas(metrics) {
    // 共享项目 UV 尺寸时，扩一张贴图会改变其他贴图的像素比例。
    return canWriteBitmap(metrics) && (Format.per_texture_uv_size || globalThis.Texture?.all?.length === 1);
}

function findLayout(group, occupied, reader, options) {
    const { metrics, requests } = group;
    const bitmap = reader.bitmap(metrics);
    if (options.preserveExistingPixels && !bitmap) {
        return failure('BITMAP_UNREADABLE', '无法读取目标贴图，无法确认空闲区域没有未分配的绘画。', metrics);
    }
    if (options.copyPixels && !canWriteBitmap(metrics)) {
        return failure('BITMAP_READ_ONLY', '目标贴图为外链、动画、图层贴图或无法更新位图，请改用 UV 共享或关闭像素复制。', metrics);
    }
    if (hasLayers(metrics.texture)) {
        return failure('LAYERED_ATLAS_OCCUPANCY_UNKNOWN', '合成图无法证明隐藏图层的区域为空，请使用 UV 共享。', metrics);
    }
    if (options.copyPixels && !bitmap) return failure('BITMAP_UNREADABLE', '无法读取目标贴图。', metrics);
    const { width, height } = metrics;
    const fits = (w, h) => placeFaces(requests, w, h, occupied, options.preserveExistingPixels ? bitmap : null, metrics, options);
    let placements = fits(width, height);
    let w = width, h = height;
    if (!placements && options.allowAtlasGrowth && bitmap && canGrowAtlas(metrics) && width <= MAX_GROWN_SIZE && height <= MAX_GROWN_SIZE) {
        // 先尝试最小面积的扩展，保留物理与逻辑坐标间的原倍率。
        const sizes = [];
        for (let nextW = width; nextW <= MAX_GROWN_SIZE; nextW *= 2) {
            for (let nextH = height; nextH <= MAX_GROWN_SIZE; nextH *= 2) {
                if (nextW !== width || nextH !== height) sizes.push([nextW, nextH]);
            }
        }
        sizes.sort((a, b) => a[0] * a[1] - b[0] * b[1]);
        for (const [newWidth, newHeight] of sizes) {
            placements = fits(newWidth, newHeight);
            if (placements) {
                [w, h] = [newWidth, newHeight];
                break;
            }
        }
    }
    if (!placements) {
        return failure('UV_NO_SPACE', '无法在指定区域内为全部面找到独立 UV 空间。', metrics, {
            padding: options.padding, region: options.region ?? null, allowAtlasGrowth: options.allowAtlasGrowth,
            growthSupported: canGrowAtlas(metrics), maxGrownSize: MAX_GROWN_SIZE,
            required: requests.map(request => ({ cubeId: request.cube.uuid, face: request.face, pixels: [request.width, request.height] })),
        });
    }
    return { ok: true, metrics, bitmap, placements, width: w, height: h, grown: w !== width || h !== height };
}

function failure(code, error, metrics, details = {}) {
    return { ok: false, code, error, ...(metrics ? { textureId: metrics.texture.uuid, atlasSize: [metrics.width, metrics.height] } : {}), ...details };
}

function copyPlacementPixels(context, { rect, request }) {
    const { source, sourceBitmap } = request;
    const [left, top, right, bottom] = source.rect;
    const width = rect[2] - rect[0], height = rect[3] - rect[1];
    const pixels = context.createImageData(width, height);
    // 在图集中原方向复制，旋转和镜像继续由面的 UV 端点和 rotation 表达。
    for (let y = 0; y < height; y++) {
        const v = Math.floor(top + (y + 0.5) * (bottom - top) / height);
        for (let x = 0; x < width; x++) {
            const u = Math.floor(left + (x + 0.5) * (right - left) / width);
            const from = (v * source.metrics.width + u) * 4;
            const to = (y * width + x) * 4;
            for (let channel = 0; channel < 4; channel++) pixels.data[to + channel] = sourceBitmap.data[from + channel];
        }
    }
    context.putImageData(pixels, rect[0], rect[1]);
}

function samePixel(a, i, b, j) {
    return a[i] === b[j] && a[i + 1] === b[j + 1] && a[i + 2] === b[j + 2] && a[i + 3] === b[j + 3];
}

function verifyStagedPixels(layout, staged, copyPixels) {
    const { metrics, width, height, placements } = layout;
    const original = layout.bitmap.data;
    const output = staged.data;
    let changedPixels = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const outputIndex = (y * width + x) * 4;
            const existed = x < metrics.width && y < metrics.height;
            const same = existed ? samePixel(original, (y * metrics.width + x) * 4, output, outputIndex) :
                !output[outputIndex] && !output[outputIndex + 1] && !output[outputIndex + 2] && !output[outputIndex + 3];
            if (same) continue;
            if (!copyPixels || !placements.some(({ rect: [left, top, right, bottom] }) => x >= left && x < right && y >= top && y < bottom)) {
                throw modelError('UNAUTHORIZED_PIXEL_CHANGE', `UV 计划改变了分配区域外的像素 (${x}, ${y})。`);
            }
            changedPixels++;
        }
    }
    return { changedPixels, outsideAllocatedRegions: 0, checkedPixels: width * height };
}

function stageBitmap(layout, copyPixels) {
    if (!copyPixels && !layout.grown) return null;
    const canvas = makeCanvas(layout.width, layout.height);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('无法创建贴图编辑画布。');
    context.putImageData(layout.bitmap, 0, 0);
    if (copyPixels) layout.placements.forEach(placement => copyPlacementPixels(context, placement));
    const pixelDiff = verifyStagedPixels(layout, context.getImageData(0, 0, layout.width, layout.height), copyPixels);
    const source = canvas.toDataURL('image/png');
    if (!source.startsWith('data:image/png;base64,')) throw new Error('无法导出更新后的 PNG。');
    return { canvas, source, layout, pixelDiff };
}

function verifyBitmapBase({ metrics, bitmap }) {
    const current = textureMetrics(metrics.texture);
    if (!current || !canWriteBitmap(current) || current.source !== metrics.source || current.width !== metrics.width ||
        current.height !== metrics.height || current.uvWidth !== metrics.uvWidth || current.uvHeight !== metrics.uvHeight) {
        throw modelError('UV_PLAN_CONFLICT', '贴图或图层状态在 UV 规划后发生变化，请重新规划。');
    }
    const data = createUvReader().bitmap(current)?.data;
    if (!data || data.length !== bitmap.data.length) throw modelError('UV_PLAN_CONFLICT', '无法核对 UV 规划使用的贴图。');
    for (let i = 0; i < data.length; i++) {
        if (data[i] !== bitmap.data[i]) throw modelError('UV_PLAN_CONFLICT', '贴图像素在 UV 规划后发生变化，请重新规划。');
    }
}

function updateBitmap(update) {
    const { layout, source } = update;
    const { texture, scale } = layout.metrics;
    if (layout.grown) {
        const uvWidth = layout.width / scale[0], uvHeight = layout.height / scale[1];
        if (Format.per_texture_uv_size) {
            texture.uv_width = uvWidth;
            texture.uv_height = uvHeight;
            texture.flags?.delete?.('update_uv_size_from_resolution');
        } else {
            Project.texture_width = uvWidth;
            Project.texture_height = uvHeight;
        }
        if (Project.box_uv && Format.single_texture) texture.keep_size = true;
    }
    texture.saved = false;
    texture.updateSource(source);
    // 原生图片异步解码，同一批事务先读取已提交的新画布。
    pendingImages.set(texture, update);
    texture.img?.addEventListener?.('load', () => {
        if (pendingImages.get(texture) === update) pendingImages.delete(texture);
    }, { once: true });
}

function uvFromPlacement({ request, rect }, scale) {
    const uv = rect.map((value, index) => value / scale[index % 2]);
    if (request.source.uv[0] > request.source.uv[2]) [uv[0], uv[2]] = [uv[2], uv[0]];
    if (request.source.uv[1] > request.source.uv[3]) [uv[1], uv[3]] = [uv[3], uv[1]];
    return uv;
}

function serializeTexture(metrics, size = [metrics.width, metrics.height]) {
    const { texture, scale, frames } = metrics;
    return {
        textureId: texture.uuid, name: texture.name, logicalSize: size.map((value, index) => value / scale[index]),
        pixelSize: [size[0], size[1] * frames], frameSize: size, frames, pixelsPerLogicalUV: [...scale],
        quantizationStep: scale.map(value => 1 / value),
    };
}

function faceId(record) {
    return { cubeId: record.cube.uuid, name: record.cube.name, face: record.key, textureId: record.texture?.uuid ?? null };
}

function writeReport(write) {
    const size = write.uv ? [Math.abs(write.uv[2] - write.uv[0]), Math.abs(write.uv[3] - write.uv[1])] : null;
    const pixels = size?.map((value, axis) => value * write.metrics.scale[axis]);
    if (write.rotation % 180) pixels?.reverse();
    const dimensions = cubeDimensions(write.cube);
    return {
        cubeId: write.cube.uuid, face: write.face, reference: faceId(write.source), textureId: write.texture.uuid,
        uv: [...write.uv], rotation: write.rotation, pixelSize: pixels?.map(snap),
        pixelsPerUnit: pixels?.map((value, index) => {
            const extent = dimensions[FACE_AXES[write.face][index]];
            return positive(extent) ? value / extent : null;
        }),
        ...(write.densityBasis ? { densityBasis: write.densityBasis, copiedPixels: Boolean(write.sourceBitmap) } : {}),
        ...(write.style ? { style: write.style } : {}),
    };
}

// 接收同一笔编辑中的所有面。新方块可传尚未 init 的 Cube 对象，再由调用方在 apply 前初始化。
export function prepareFaceUvInheritance(args) {
    const { uvPolicy, region, excludeDecorations = true } = args;
    const profile = uvPolicy?.profile;
    if (uvPolicy && (uvPolicy.mode !== 'inherit_author_style' || (profile && profile.schemaVersion !== STYLE_VERSION) ||
        (uvPolicy.role !== undefined && !STYLE_ROLES.includes(uvPolicy.role)))) {
        return failure('INVALID_UV_STYLE_POLICY', 'UV 风格策略的类型、角色或配置版本无效。');
    }
    const layout = args.layout ?? (uvPolicy && uvPolicy.independent !== false ? 'independent' : 'share');
    const padding = args.padding ?? profile?.padding ?? 1;
    const copyPixels = uvPolicy?.copyPixels ?? args.copyPixels ?? true;
    const allowAtlasGrowth = (uvPolicy ? uvPolicy.allowGrowth : args.allowAtlasGrowth) === true;
    const preserveExistingPixels = Boolean(uvPolicy) || args.preserveExistingPixels !== false || copyPixels || allowAtlasGrowth;
    const options = { padding, copyPixels, allowAtlasGrowth, preserveExistingPixels, region };
    if (!['share', 'mirror', 'independent'].includes(layout) || !Number.isSafeInteger(padding) || padding < 0 ||
        (region && (!['x', 'y', 'width', 'height'].every(key => Number.isSafeInteger(region[key])) ||
            region.x < 0 || region.y < 0 || region.width < 1 || region.height < 1 ||
            !Number.isSafeInteger(region.x + region.width) || !Number.isSafeInteger(region.y + region.height)))) {
        return failure('INVALID_UV_OPTIONS', 'UV 模式、物理像素边距或分配区域无效。');
    }
    const policyReference = resolveUvStyleReference(uvPolicy);
    const specs = (args.faces ?? [args]).map(spec => ({ ...spec, referenceCube: policyReference ?? spec.referenceCube }));
    if (!specs.length) return failure('NO_UV_FACES', '没有可处理的目标面。');
    const reader = createUvReader({ classifyTransparency: Boolean(uvPolicy) });
    const live = new Set(projectCubes());
    const sources = new Map();
    const boxes = new Map();
    const targets = new Map();
    const prospectiveParents = new Map();
    const groups = new Map();
    const writes = [];
    const state = checkProject(args);
    const project = Project;
    const previousPlan = appliedPlans.get(project);
    const referenceCubes = [...new Set([...(args.referenceCubes ?? []), ...specs.map(spec => spec.referenceCube).filter(Boolean)])];
    for (const cube of referenceCubes) {
        sources.set(cube, cubeFaceRecords([cube], reader, layout === 'independent' || Boolean(uvPolicy)));
    }
    const referenceRecords = [...sources.values()].flat();
    const validSources = records => records.filter(usableUvRegion);
    for (const [cube, records] of sources) sources.set(cube, validSources(records));
    const references = validSources(referenceRecords);
    const allMatchingDensities = new Map();
    const summarizeDensity = uvPolicy ? records => bodyDensity(records, excludeDecorations) : records => densityReference(records, excludeDecorations);
    let baseline = null;
    if (layout === 'independent') {
        baseline = summarizeDensity(references).physical;
        if (!baseline.every(positive) && !(uvPolicy && profile?.mainDensity?.every(positive))) {
            const excluded = new Set([...referenceCubes, ...specs.map(spec => spec.cube)]);
            const contextual = summarizeDensity(cubeFaceRecords([...live].filter(cube => !excluded.has(cube)), reader)).physical;
            baseline = baseline.map((value, axis) => value ?? contextual[axis]);
        }
    }
    for (const spec of specs) {
        const { cube, face, referenceCube, referenceFace = face, pixelsPerUnit, parent } = spec;
        if (!FACE_KEYS.includes(face) || !cube?.faces?.[face]) return failure('INVALID_TARGET_FACE', '目标方块或面不存在。');
        if (cube.locked) return failure('TARGET_LOCKED', `目标方块 ${cube.name} 已锁定。`);
        if (Format.box_uv && !Format.optional_box_uv) return failure('PER_FACE_UV_UNSUPPORTED', '当前格式只支持盒式 UV。');
        if (targets.get(cube)?.has(face)) return failure('DUPLICATE_TARGET_FACE', '同一方块面在一份 UV 计划中出现多次。');
        if (!targets.has(cube)) targets.set(cube, new Set());
        targets.get(cube).add(face);
        if (parent !== undefined) prospectiveParents.set(cube, parent);
        if (cube.box_uv && !boxes.has(cube)) boxes.set(cube, boxFaceUvs(cube));
        const candidates = referenceCube ? sources.get(referenceCube) : references;
        const preferredRole = uvPolicy?.role ?? spec.uvRole ?? cube.uvStyleRole;
        const available = uvPolicy && preferredRole === 'solid_fill' ? candidates.filter(record => record.sample?.kind === 'solid') : candidates;
        const matching = available.filter(record => record.key === referenceFace);
        const fallbackFace = !referenceCube || (uvPolicy && spec.referenceFace === undefined);
        const source = matching[0] ?? (fallbackFace ? available[0] : null);
        if (!source) return failure('INVALID_REFERENCE_FACE', `找不到可用的参考面 ${referenceFace}。`, null,
            { cubeId: cube.uuid, face, referenceCubeId: referenceCube?.uuid ?? null, role: preferredRole });
        const role = uvPolicy ? preferredRole ?? styleRole(source, excludeDecorations, cube) : null;
        const style = uvPolicy ? { profileId: profile?.profileId ?? null, role, sample: source.sample?.kind ?? 'unknown' } : undefined;
        const fixedTexture = forcedTexture(cube, parent);
        if (layout !== 'independent') {
            if (fixedTexture && fixedTexture !== source.texture) {
                return failure('SHARED_TEXTURE_MISMATCH', '目标方块绑定的贴图与参考面不同，无法直接共享 UV。', source.metrics);
            }
            const uv = [...source.uv];
            if (layout === 'mirror') {
                // 旋转奇数个直角时，水平镜像对应图集的 V 轴。
                const axis = source.turned ? 1 : 0;
                [uv[axis], uv[axis + 2]] = [uv[axis + 2], uv[axis]];
            }
            writes.push({ cube, face, source, texture: source.texture, metrics: source.metrics, uv, rotation: source.rotation, style });
            continue;
        }
        const texture = fixedTexture ?? faceTexture(cube.faces[face]) ?? source.texture;
        const metrics = reader.metrics(texture);
        if (!metrics) return failure('INVALID_TEXTURE', '目标贴图未加载或分辨率无效。');
        const dimensions = cubeDimensions(cube);
        const geometry = FACE_AXES[face].map(axis => dimensions[axis]);
        if (!geometry.every(positive)) return failure('DEGENERATE_TARGET_FACE', '目标面的几何尺寸为零或无效。');
        const override = typeof pixelsPerUnit === 'number' ? [pixelsPerUnit, pixelsPerUnit] : pixelsPerUnit;
        if (pixelsPerUnit !== undefined && (!Array.isArray(override) || override.length !== 2 || !override.every(positive))) {
            return failure('INVALID_UV_DENSITY', '逐面物理像素密度必须是正数或一对横纵正数。');
        }
        const forDensity = uvPolicy ? [source, ...matching].filter(record => styleRole(record, excludeDecorations) === role ||
            (record === source && preferredRole && role !== 'body')) : matching;
        const densityKey = `${referenceFace}/${role ?? ''}`;
        const measureMatching = () => (uvPolicy ? densityReference(uniqueDensityRecords(forDensity), false) : summarizeDensity(matching)).physical;
        if (!referenceCube && !allMatchingDensities.has(densityKey)) allMatchingDensities.set(densityKey, measureMatching());
        const matchingDensity = referenceCube ? measureMatching() : allMatchingDensities.get(densityKey);
        const defaultDensity = source.turned ? [...metrics.scale].reverse() : metrics.scale;
        const roleProfile = profile?.roleDensities?.[role];
        const roleFaceDensity = roleProfile?.byFace?.[source.key];
        const choices = [
            ['explicit', override], ['profile_role_face', roleFaceDensity], ['profile_role', roleProfile?.density],
            ['matching_face', matchingDensity], ['profile_body', profile?.mainDensity], ['reference_median', baseline], ['texture_scale', defaultDensity],
        ];
        const sizes = geometry.map((extent, axis) => {
            if (!override && role === 'solid_fill') return { pixels: Math.max(1, Math.round(source.physicalSize?.[axis] ?? 1)), basis: 'solid_sample' };
            const [basis, values] = choices.find(([, values]) => positive(values?.[axis]));
            return { pixels: Math.max(1, Math.round(extent * values[axis])), basis };
        });
        const densityBasis = sizes.map(value => value.basis);
        const size = sizes.map(value => value.pixels);
        if (style && ['decoration', 'pattern_overlay', 'trim', 'hair_tip', 'eye_highlight'].includes(role)) {
            const body = geometry.map((_, axis) => profile?.mainDensity?.[axis] ?? baseline[axis]);
            style.bodyDensityRatio = size.map((pixels, axis) => positive(body[axis]) ? pixels / Math.max(1, Math.round(geometry[axis] * body[axis])) : null);
            style.highDensityException = style.bodyDensityRatio.some(ratio => ratio > 1.5);
        }
        const [width, height] = source.turned ? [...size].reverse() : size;
        if (![width, height].every(Number.isSafeInteger)) return failure('INVALID_UV_SIZE', '换算后的目标像素尺寸超出可分配范围。', metrics);
        const sourceBitmap = copyPixels ? reader.bitmap(source.metrics) : null;
        if (copyPixels && (!sourceBitmap || source.metrics.frames !== 1)) {
            return failure('REFERENCE_BITMAP_UNAVAILABLE', '无法复制参考面的贴图像素。', source.metrics);
        }
        if (!groups.has(texture)) groups.set(texture, { metrics, requests: [] });
        groups.get(texture).requests.push({ cube, face, source, sourceBitmap, texture, metrics, rotation: source.rotation, width, height, densityBasis, style });
    }
    const textureReports = [];
    const bitmapUpdates = [];
    if (groups.size) {
        // 所有现用区域都保留，包括本次会改动的目标面及网格面。
        const otherFaces = [...cubeFaceRecords([...live], reader, false), ...meshFaceRecords(reader)];
        const occupancy = new Map([...groups.keys()].map(texture => [texture, []]));
        for (const record of otherFaces) {
            if (record.rect) occupancy.get(record.texture)?.push(pixelBounds(record.rect));
        }
        for (const [cube, keys] of targets) {
            if (live.has(cube)) continue;
            const fixedTexture = forcedTexture(cube, prospectiveParents.get(cube));
            for (const [key, face] of Object.entries(cube.faces)) {
                if (keys.has(key) || face.texture === null) continue;
                const texture = fixedTexture ?? faceTexture(face);
                const occupied = occupancy.get(texture);
                if (!occupied) continue;
                const rect = continuousRect(boxes.get(cube)?.[key] ?? face.uv, groups.get(texture).metrics.scale);
                if (rect) occupied.push(pixelBounds(rect));
            }
        }
        for (const [texture, group] of groups) {
            group.requests.sort((a, b) => b.width * b.height - a.width * a.height || Math.max(b.width, b.height) - Math.max(a.width, a.height));
            const result = findLayout(group, occupancy.get(texture), reader, options);
            if (!result.ok) return result;
            let pixelDiff;
            try {
                const update = stageBitmap(result, copyPixels);
                if (update) {
                    bitmapUpdates.push(update);
                    pixelDiff = update.pixelDiff;
                }
            } catch (error) {
                return failure(error.code ?? 'BITMAP_PREPARE_FAILED', error.message, group.metrics);
            }
            for (const placement of result.placements) {
                writes.push({ ...placement.request, uv: uvFromPlacement(placement, group.metrics.scale) });
            }
            textureReports.push({ ...serializeTexture(group.metrics, [result.width, result.height]),
                originalFrameSize: [group.metrics.width, group.metrics.height], grown: result.grown, ...(pixelDiff && { pixelDiff }) });
        }
    }
    if (layout !== 'independent') {
        for (const metrics of new Set(writes.map(write => write.metrics))) textureReports.push(serializeTexture(metrics));
    }
    const textures = bitmapUpdates.map(update => update.layout.metrics.texture);
    const uv_mode = !Format.per_texture_uv_size && bitmapUpdates.some(update => update.layout.grown);
    const elements = [...targets.keys()].filter(cube => live.has(cube));
    const preview = { ok: true, layout, faces: writes.map(writeReport), textures: textureReports, bitmap: textures.length > 0, uv_mode,
        ...(uvPolicy ? { uvStyle: { profileId: profile?.profileId ?? null, padding, source: 'observed_uv', authorReviewed: false } } : {}) };
    return {
        ok: true, elements, textures, bitmap: textures.length > 0, uv_mode, preview,
        apply(tx) {
            if (Project !== project) throw modelError('PROJECT_CHANGED', 'UV 规划后切换了当前工程。');
            checkProject({ projectId: state.projectId, expectedRevision: state.revision });
            const active = new Set(projectCubes());
            if (writes.some(write => !active.has(write.cube))) throw modelError('UV_TARGET_NOT_INITIALIZED', '写入 UV 前必须先在事务中初始化目标方块。');
            const changedAtlas = writes.some(write => {
                const fixed = forcedTexture(write.cube);
                return fixed && fixed !== write.texture;
            });
            if (changedAtlas) throw modelError('UV_PLAN_CONFLICT', '目标方块的父骨骼使用另一张贴图，请指定目标父骨骼后重新规划。');
            if (previousPlan !== appliedPlans.get(project)) {
                // 同一事务中，其他 UV 写入可能已占用原计划的空位。用当前图集重算并核对 Undo 范围。
                const next = prepareFaceUvInheritance(args);
                if (!next.ok) throw modelError(next.code, next.error, next);
                if ((next.uv_mode && !uv_mode) || next.textures.some(texture => !textures.includes(texture))) {
                    throw modelError('UV_PLAN_CONFLICT', '图集重算扩大了撤销范围，请重新规划本批 UV。');
                }
                return next.apply(tx);
            }
            for (const { layout } of bitmapUpdates) verifyBitmapBase(layout);
            for (const update of bitmapUpdates) updateBitmap(update);
            for (const [cube, uvs] of boxes) {
                if (!cube.box_uv) continue;
                cube.box_uv = false;
                for (const [key, uv] of Object.entries(uvs)) {
                    const face = cube.faces[key];
                    if (face && face.texture !== null) face.uv = [...uv];
                }
            }
            for (const write of writes) {
                const face = write.cube.faces[write.face];
                face.uv = [...write.uv];
                face.rotation = write.rotation;
                face.texture = write.texture.uuid;
                if (faceTexture(face) !== write.texture) throw modelError('UV_TEXTURE_BINDING_CHANGED', '目标面的实际贴图绑定与 UV 计划不符。');
                write.cube.autouv = 0;
            }
            for (const cube of targets.keys()) {
                cube.preview_controller?.updateFaces?.(cube);
                cube.preview_controller?.updateUV?.(cube);
            }
            if (bitmapUpdates.some(update => update.layout.grown)) globalThis.Canvas?.updateAllUVs?.();
            globalThis.Canvas?.updatePixelGrid?.();
            globalThis.UVEditor?.loadData?.();
            appliedPlans.set(project, {});
            return { ...preview, applied: true };
        },
    };
}

export function prepareUvAssignment(args = {}) {
    checkProject(args);
    if ((args.mode !== undefined && args.mode !== 'per_face') || (args.densityMode !== undefined && args.densityMode !== 'inherit')) {
        return failure('INVALID_UV_OPTIONS', '分配支持 per_face 模式和 inherit 密度。');
    }
    const targets = resolveCubes(args.targets, { includeChildren: args.includeChildren !== false, all: args.all === true });
    if (!targets.length) return failure('NO_UV_TARGETS', '没有找到目标方块。');
    const selected = new Set(targets);
    const referenceCubes = args.uvPolicy?.reference ? [resolveUvStyleReference(args.uvPolicy)] : args.reference ? resolveCubes([args.reference]) :
        projectCubes().filter(cube => !selected.has(cube));
    if (!referenceCubes.length && !args.reference) referenceCubes.push(...targets);
    if (!referenceCubes.length) return failure('NO_UV_REFERENCE', '没有找到用于继承的参考方块。');
    const faces = targets.flatMap(cube => {
        const dimensions = cubeDimensions(cube);
        return (args.faces ?? FACE_KEYS).filter(key => cube.faces?.[key] && cube.faces[key].texture !== null &&
            FACE_AXES[key]?.every(axis => positive(dimensions[axis]))).map(face => ({ cube, face }));
    });
    const layout = args.mirror ? 'mirror' : (args.uvPolicy?.independent ?? args.independent) === false ? 'share' : 'independent';
    return prepareFaceUvInheritance({ ...args, faces, referenceCubes, layout });
}

function targetQuery(args) {
    const cubes = resolveCubes(args.targets, { includeChildren: args.includeChildren !== false, all: args.all === true });
    return cubes.length || args.targets?.length ? cubes : projectCubes();
}

function reportDensity(baseline, args) {
    return {
        sampleCount: baseline.sampleCount,
        ...(args.includeLogicalUV !== false ? { logicalUvPerUnit: baseline.logical, logicalDistribution: baseline.axes.map(axis => axis.logical) } : {}),
        ...(args.includePhysicalPixels !== false ? { physicalPixelsPerUnit: baseline.physical, physicalDistribution: baseline.axes.map(axis => axis.physical) } : {}),
    };
}

function projectUvSize() {
    return [Project.texture_width, Project.texture_height];
}

function densityRatios(record, baseline) {
    if (!record.physicalSize) return [null, null];
    return baseline.physical.map((density, axis) => {
        if (!positive(density)) return null;
        const expected = record.geometry[axis] * density;
        const pixels = record.physicalSize[axis];
        if (pixels <= 1 + EPSILON && expected <= 1 + EPSILON) return 1;
        return pixels / Math.max(1, Math.round(expected));
    });
}

function rectGroups(records) {
    const atlases = new Map();
    for (const record of records) {
        if (!record.rect) continue;
        if (!atlases.has(record.texture)) atlases.set(record.texture, new Map());
        const byRect = atlases.get(record.texture);
        const key = record.rect.map(value => value.toPrecision(12)).join(',');
        if (!byRect.has(key)) byRect.set(key, { rect: record.rect, entries: [] });
        byRect.get(key).entries.push(record);
    }
    return atlases;
}

function uvBounds(record) {
    const { rect, metrics } = record;
    return rect.map((value, index) => value / metrics.scale[index % 2]);
}

function sharedReport({ entries }) {
    const sample = entries[0];
    const orientations = new Set(entries.map(record => `${record.rotation}/${record.uv[0] > record.uv[2]}/${record.uv[1] > record.uv[3]}`));
    return {
        textureId: sample.texture.uuid, uv: uvBounds(sample), count: entries.length, sample: sample.sample?.kind ?? 'unknown',
        orientations: orientations.size, faces: entries.slice(0, 10).map(faceId),
    };
}

function describeFace(record, args) {
    return {
        ...faceId(record), uv: record.uv, geometrySize: record.geometry, rotation: record.rotation,
        mirrored: validUv(record.uv) ? [record.uv[0] > record.uv[2], record.uv[1] > record.uv[3]] : null,
        uvMode: record.cube.box_uv ? 'box' : 'per_face', sample: record.sample?.kind ?? 'unknown',
        ...(record.sample?.color ? { color: record.sample.color } : {}),
        ...(args.includeLogicalUV !== false ? { logicalUvPerUnit: record.logicalDensity ?? null } : {}),
        ...(args.includePhysicalPixels !== false ? { physicalPixelsPerUnit: record.physicalDensity ?? null } : {}),
    };
}

function analyzeUvDensity(args = {}) {
    const state = checkProject(args);
    const reader = createUvReader();
    const cubes = targetQuery(args);
    const records = cubeFaceRecords(cubes, reader);
    const baseline = densityReference(records, args.excludeDecorations);
    const limit = args.limit ?? 50;
    const offset = args.offset ?? 0;
    const tolerance = args.densityTolerance ?? 2;
    const groups = new Map();
    for (const record of records) {
        const parent = record.cube.parent;
        const key = parent?.uuid ?? null;
        if (!groups.has(key)) groups.set(key, { id: key, name: parent?.name ?? null, records: [] });
        groups.get(key).records.push(record);
    }
    const textures = [...new Set(records.map(record => record.metrics).filter(Boolean))].map(metrics => serializeTexture(metrics));
    const deviations = records.filter(record => record.sample?.kind === 'pattern').map(record => ({ record, ratios: densityRatios(record, baseline) }));
    const highDensity = deviations.filter(({ ratios }) => ratios.some(ratio => ratio > tolerance));
    const mixedDensity = deviations.filter(({ ratios }) => ratios.some(ratio => ratio !== null && (ratio < 1 / tolerance || ratio > tolerance)));
    const shared = [...rectGroups(records).values()].flatMap(groups => [...groups.values()].filter(group => group.entries.length > 1));
    const samples = { pattern: 0, solid: 0, blank: 0, unknown: 0 };
    for (const record of records) samples[record.sample?.kind ?? 'unknown']++;
    const region = ({ record, ratios }) => ({ ...describeFace(record, args), ratios });
    return {
        ok: true, ...state, logicalResolution: projectUvSize(), textures, cubes: cubes.length, totalFaces: records.length,
        density: reportDensity(baseline, args), samples, minimumPhysicalPixels: 1,
        ...(args.groupByBone !== false ? { byBone: [...groups.values()].slice(offset, offset + limit).map(group => ({
            boneId: group.id, name: group.name, faces: group.records.length,
            ...reportDensity(densityReference(group.records, args.excludeDecorations), args),
        })), totalBones: groups.size } : {}),
        highDensityRegions: highDensity.slice(offset, offset + limit).map(region), totalHighDensityRegions: highDensity.length,
        suspectedMixedDensity: mixedDensity.slice(offset, offset + limit).map(region), totalSuspectedMixedDensity: mixedDensity.length,
        sharedUV: shared.slice(offset, offset + limit).map(sharedReport), totalSharedUV: shared.length,
        ...(args.includeFaces ? { faces: records.slice(offset, offset + limit).map(record => describeFace(record, args)) } : {}),
    };
}

function rankedCounts(values, limit) {
    const counts = new Map();
    for (const value of values) {
        const key = JSON.stringify(value);
        if (!counts.has(key)) counts.set(key, { value, count: 0 });
        counts.get(key).count++;
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || (typeof a.value === 'number' && typeof b.value === 'number' ?
        a.value - b.value : JSON.stringify(a.value).localeCompare(JSON.stringify(b.value)))).slice(0, limit);
}

function atlasSpacing(groups) {
    const nearest = new Map();
    const overlapping = new Set();
    for (let axis = 0; axis < 2; axis++) {
        const cross = 1 - axis;
        const ordered = [...groups].sort((a, b) => a.rect[axis] - b.rect[axis]);
        for (const [index, a] of ordered.entries()) {
            for (let j = index + 1; j < ordered.length; j++) {
                const b = ordered[j];
                const gap = b.rect[axis] - a.rect[axis + 2];
                if (gap > MAX_STYLE_GAP) break;
                if (a.rect[cross] >= b.rect[cross + 2] || b.rect[cross] >= a.rect[cross + 2]) continue;
                if (gap < 0) {
                    overlapping.add(a);
                    overlapping.add(b);
                    continue;
                }
                nearest.set(a, Math.min(gap, nearest.get(a) ?? Infinity));
                nearest.set(b, Math.min(gap, nearest.get(b) ?? Infinity));
            }
        }
    }
    return { spacing: [...nearest.values()].map(snap), overlapping };
}

function alignedGrid(groups, axis) {
    const values = groups.flatMap(({ rect }) => [rect[axis], rect[axis + 2]]);
    if (!values.length || values.some(value => !Number.isSafeInteger(value))) return null;
    return values.reduce((divisor, value) => {
        while (value) [divisor, value] = [value, divisor % value];
        return divisor;
    }, 0) || null;
}

function sampledColors(atlases, reader, limit) {
    const buckets = new Map();
    let pixels = 0;
    for (const [texture, groups] of atlases) {
        const metrics = reader.metrics(texture);
        const bitmap = reader.bitmap(metrics);
        if (!bitmap) continue;
        const { width, height, frames } = metrics;
        const sampled = new Uint8Array(width * height);
        const rgba = bitmap.data;
        for (const { rect } of groups.values()) {
            const [left, top, right, bottom] = pixelBounds(rect);
            for (let y = top; y < bottom; y++) {
                for (let x = left; x < right; x++) {
                    const index = y * width + x;
                    if (sampled[index]) continue;
                    sampled[index] = 1;
                    for (let frame = 0; frame < frames; frame++) {
                        const i = (index + frame * width * height) * 4;
                        if (rgba[i + 3] === 0) continue;
                        const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
                        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
                        if (!buckets.has(key)) buckets.set(key, [0, 0, 0, 0]);
                        const bucket = buckets.get(key);
                        bucket[0] += r;
                        bucket[1] += g;
                        bucket[2] += b;
                        bucket[3]++;
                        pixels++;
                    }
                }
            }
        }
    }
    const colors = [...buckets.values()].sort((a, b) => b[3] - a[3]).slice(0, limit).map(([r, g, b, count]) => {
        const rgb = [r, g, b].map(value => Math.round(value / count));
        return { rgb, luminance: Number(((rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722) / 255).toFixed(3)), count };
    });
    return { colors, sampledVisiblePixels: pixels, rgbBucketSize: 8 };
}

function roleStatistics(records) {
    const density = densityReference(uniqueDensityRecords(records), false);
    const byFace = Object.fromEntries(FACE_KEYS.flatMap(face => {
        const local = records.filter(record => record.key === face);
        if (!local.length) return [];
        return [[face, densityReference(uniqueDensityRecords(local), false).physical]];
    }));
    return { density: density.physical, byFace, sampleCount: density.sampleCount };
}

export function sampleUvDensities(cubes) {
    const reader = createUvReader({ classifyTransparency: true });
    return cubes.map(cube => {
        const records = cubeFaceRecords([cube], reader);
        return { ...roleStatistics(records.filter(record => styleRole(record) === 'body')),
            faces: records.filter(record => record.physicalDensity && insideAtlas(record.rect, record.metrics) && record.rotation % 90 === 0).map(record => ({
                face: record.key, sample: record.sample?.kind ?? 'unknown', role: styleRole(record),
                physicalPixelsPerUnit: record.physicalDensity, pixelSize: record.physicalSize,
                logicalStep: record.metrics.scale.map(value => 1 / value), rotation: record.rotation,
            })) };
    });
}

function styleProfileId(basis) {
    let hash = 2166136261;
    for (const char of JSON.stringify(basis)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return `uv_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function usableUvRegion(record) {
    return record.metrics && insideAtlas(record.rect, record.metrics) && record.rotation % 90 === 0;
}

export function analyzeUvStyle(args = {}) {
    const state = checkProject(args);
    const { limit = 20, offset = 0, excludeDecorations = true } = args;
    const cubes = resolveCubes(args.targets, { includeChildren: args.includeChildren !== false, all: !args.targets?.length });
    if (!cubes.length) return failure('NO_UV_TARGETS', '没有找到可采样的方块。');
    const reader = createUvReader({ classifyTransparency: true });
    const records = cubeFaceRecords(cubes, reader);
    if (args.roleHints?.length) {
        const scope = new Set(cubes);
        const hints = new Map();
        for (const { target, role } of args.roleHints) {
            const targets = resolveCubes([target]).filter(cube => scope.has(cube));
            if (!targets.length) return failure('UV_STYLE_ROLE_OUTSIDE_SCOPE', `角色提示 ${target} 未包含在采样范围内。`);
            for (const cube of targets) {
                if (hints.has(cube) && hints.get(cube) !== role) {
                    return failure('UV_STYLE_ROLE_CONFLICT', `方块 ${cube.name} 有相互冲突的角色提示。`);
                }
                hints.set(cube, role);
            }
        }
        for (const record of records) record.roleHint = hints.get(record.cube);
    }
    const valid = records.filter(usableUvRegion);
    const atlases = rectGroups(valid);
    const regions = [...atlases.values()].flatMap(groups => [...groups.values()]);
    const solid = regions.filter(group => group.entries[0].sample?.kind === 'solid');
    const shared = regions.filter(group => group.entries.length > 1);
    const overlapping = new Set();
    const validCount = valid.length;
    const boxCount = valid.filter(record => record.cube.box_uv).length;
    const mirroredCount = valid.filter(record => record.cube.box_uv ? record.cube.mirror_uv :
        (record.uv[0] > record.uv[2]) !== (record.uv[1] > record.uv[3])).length;
    const body = bodyDensity(valid, excludeDecorations);
    const samples = { pattern: 0, solid: 0, blank: 0, unknown: records.length - validCount };
    const bones = new Map();
    const roles = new Map();
    for (const record of valid) {
        samples[record.sample?.kind ?? 'unknown']++;
        const bone = record.cube.parent?.uuid ? record.cube.parent : null;
        if (!bones.has(bone)) bones.set(bone, []);
        bones.get(bone).push(record);
        const role = styleRole(record, excludeDecorations);
        if (!roles.has(role)) roles.set(role, []);
        roles.get(role).push(record);
    }
    const textureSet = args.targets?.length ? new Set(records.map(record => record.texture).filter(Boolean)) :
        new Set([...(globalThis.Texture?.all ?? []), ...atlases.keys()]);
    const textures = [];
    const gaps = [];
    let assignedMinimum = Infinity;
    for (const texture of textureSet) {
        const metrics = reader.metrics(texture);
        if (!metrics) continue;
        const groups = [...(atlases.get(texture)?.values() ?? [])];
        const { spacing: observedSpacing, overlapping: localOverlap } = atlasSpacing(groups);
        for (const group of localOverlap) overlapping.add(group);
        gaps.push(...observedSpacing);
        for (const { rect } of groups) {
            const [left, top, right, bottom] = pixelBounds(rect);
            assignedMinimum = Math.min(assignedMinimum, right - left, bottom - top);
        }
        textures.push({ ...serializeTexture(metrics), hasLayers: hasLayers(texture),
            observedGridPixels: [alignedGrid(groups, 0), alignedGrid(groups, 1)],
            pixelAlignedRegions: groups.filter(({ rect }) => rect.every(Number.isInteger)).length,
            regions: groups.length, spacing: rankedCounts(observedSpacing, limit) });
    }
    const independentCount = regions.filter(group => group.entries.length === 1 && !overlapping.has(group)).length;
    const decorations = valid.filter(record => record.decoration || ['pattern_overlay', 'trim', 'hair_tip', 'eye_highlight'].includes(styleRole(record, excludeDecorations)));
    const spacing = rankedCounts(gaps, limit);
    const roleDensities = Object.fromEntries(STYLE_ROLES.filter(role => roles.has(role)).map(role => [role, roleStatistics(roles.get(role))]));
    const densityRatiosForBody = uniqueDensityRecords((roles.get('body') ?? []).filter(record => record.sample?.kind === 'pattern'))
        .flatMap(record => densityRatios(record, body)).filter(positive);
    const agreement = densityRatiosForBody.length ? densityRatiosForBody.filter(ratio => ratio >= 2 / 3 && ratio <= 1.5).length / densityRatiosForBody.length : 0;
    const profile = {
        schemaVersion: STYLE_VERSION, source: 'observed_uv', authorReviewed: false,
        logicalResolution: projectUvSize(), physicalResolution: textures.length === 1 ? textures[0].pixelSize : null,
        mainDensity: body.physical, mainLogicalDensity: body.logical, roleDensities,
        uvStep: textures.length === 1 ? textures[0].quantizationStep : null,
        minimumFacePixels: Number.isFinite(assignedMinimum) ? assignedMinimum : null,
        preferredUVMode: !validCount || boxCount * 2 === validCount ? null : boxCount * 2 > validCount ? 'box' : 'per_face',
        padding: spacing.find(item => Number.isInteger(item.value))?.value ?? null,
        decorationPolicy: decorations.length ? 'allow_exception' : 'insufficient_evidence',
        confidence: Number((agreement * Math.min(...body.axes.map(axis => axis.physical.samples), 12) / 12 *
            (records.length ? 1 - samples.unknown / records.length : 0)).toFixed(3)),
    };
    profile.profileId = styleProfileId([state.projectId, cubes.map(cube => cube.uuid).sort(), profile]);
    const typeSummary = [...roles].map(([role, rows]) => ({
        role, faces: rows.length, density: roleDensities[role],
        commonPixelSizes: rankedCounts(rows.map(record => [snap(record.rect[2] - record.rect[0]), snap(record.rect[3] - record.rect[1])]), limit),
        sampleKinds: rankedCounts(rows.map(record => record.sample?.kind ?? 'unknown'), limit),
        highDensityFaces: rows.filter(record => record.sample?.kind === 'pattern' && densityRatios(record, body).some(ratio => ratio > 1.5)).length,
    }));
    return { ok: true, ...state, profile, textures, totalCubes: cubes.length, totalFaces: records.length, samples,
        mainDensity: reportDensity(body, args),
        byBone: [...bones].slice(offset, offset + limit).map(([bone, rows]) => ({ boneId: bone?.uuid ?? null, name: bone?.name ?? null,
            faces: rows.length, ...reportDensity(bodyDensity(rows, excludeDecorations), args) })), totalBones: bones.size,
        commonUVSizes: rankedCounts(valid.map(record => [snap(Math.abs(record.uv[0] - record.uv[2])), snap(Math.abs(record.uv[1] - record.uv[3]))]), limit),
        assignments: { validFaces: validCount, boxFaces: boxCount, independentFaces: independentCount, mirroredFaces: mirroredCount,
            overlappingRegions: overlapping.size, independentRatio: validCount ? independentCount / validCount : null,
            mirrorRatio: validCount ? mirroredCount / validCount : null },
        decorations: { faces: decorations.length, sampleKinds: rankedCounts(decorations.map(record => record.sample?.kind ?? 'unknown'), limit) },
        solidRegions: solid.slice(offset, offset + limit).map(group => ({ ...sharedReport(group), rgba: group.entries[0].sample.color ?? null })),
        totalSolidRegions: solid.length, sharedUV: shared.slice(offset, offset + limit).map(sharedReport), totalSharedUV: shared.length,
        palette: sampledColors(atlases, reader, limit), byRole: typeSummary, spacing,
    };
}

function regionIsIntentional(group, args) {
    const first = group.entries[0];
    return (args.allowSolidColorSharing && first.sample?.kind === 'solid') || args.intentionalSharedRegions?.some(mark => {
        if (mark.textureId !== first.texture.uuid) return false;
        const marked = continuousRect(mark.uv, first.metrics.scale);
        return marked?.every((value, index) => Math.abs(value - group.rect[index]) < EPSILON);
    });
}

function seamUsesDifferentColors(bitmap, metrics, a, b, padding) {
    if (!bitmap) return false;
    const { width, height, frames } = metrics;
    const { data } = bitmap;
    for (let perpendicular = 0; perpendicular < 2; perpendicular++) {
        const along = 1 - perpendicular;
        const [first, second] = a[perpendicular] < b[perpendicular] ? [a, b] : [b, a];
        if (first[perpendicular + 2] > second[perpendicular] || second[perpendicular] - first[perpendicular + 2] > padding) continue;
        const start = Math.max(first[along], second[along]);
        const end = Math.min(first[along + 2], second[along + 2]);
        const firstPixel = Math.ceil(first[perpendicular + 2]) - 1;
        const secondPixel = Math.floor(second[perpendicular]);
        if (firstPixel === secondPixel && start < end) return true;
        for (let frame = 0; frame < frames; frame++) {
            const startIndex = frame * width * height;
            for (let pos = Math.floor(start); pos < Math.ceil(end) && start < end; pos++) {
                const from = (startIndex + (perpendicular ? firstPixel * width + pos : pos * width + firstPixel)) * 4;
                const to = (startIndex + (perpendicular ? secondPixel * width + pos : pos * width + secondPixel)) * 4;
                const firstAlpha = data[from + 3], secondAlpha = data[to + 3];
                if (firstAlpha !== secondAlpha || (firstAlpha &&
                    (data[from] !== data[to] || data[from + 1] !== data[to + 1] || data[from + 2] !== data[to + 2]))) return true;
            }
        }
    }
    return false;
}

function inspectUvQuality(args = {}) {
    const state = checkProject(args);
    const selected = new Set(targetQuery(args));
    const reader = createUvReader();
    const records = cubeFaceRecords(projectCubes(), reader);
    const local = records.filter(record => selected.has(record.cube));
    const baseline = densityReference(records, args.excludeDecorations);
    const densityTolerance = args.densityTolerance ?? 2;
    const stretchTolerance = args.stretchTolerance ?? 2;
    const padding = args.padding ?? 1;
    const limit = args.limit ?? 50, offset = args.offset ?? 0;
    const issues = [], counts = {};
    let totalIssues = 0, intentionalShares = 0;
    const add = (code, details) => {
        counts[code] = (counts[code] ?? 0) + 1;
        if (totalIssues >= offset && issues.length < limit) issues.push({ code, ...details });
        totalIssues++;
    };
    for (const record of local) {
        const face = faceId(record);
        if (!record.metrics) {
            add('MISSING_TEXTURE', { face });
            continue;
        }
        if (!record.rect) {
            if (record.geometry.every(positive)) add('DEGENERATE_UV', { face, uv: record.uv });
            continue;
        }
        if (!insideAtlas(record.rect, record.metrics)) add('UV_OUT_OF_BOUNDS', { face, uv: record.uv, frameSize: [record.metrics.width, record.metrics.height] });
        if (record.rect.some(value => !Number.isInteger(value))) add('PIXEL_MISALIGNED', { face, pixelBounds: record.rect });
        if (record.rotation % 90 !== 0) add('INVALID_UV_ROTATION', { face, rotation: record.rotation });
        if (record.sample?.kind === 'blank') add('BLANK_SAMPLE', { face, uv: record.uv });
        if (['solid', 'blank'].includes(record.sample?.kind) || !record.physicalDensity) continue;
        // 用物理密度衡量拉伸，扣除项目常用的横纵比例及一像素量化下限。
        const ratios = densityRatios(record, baseline);
        const stretch = ratios.every(positive) ? ratios[0] / ratios[1] : record.physicalDensity[0] / record.physicalDensity[1];
        if (stretch > stretchTolerance || stretch < 1 / stretchTolerance) add('UV_STRETCHED', { face, ratio: stretch });
        if (ratios.some(ratio => ratio !== null && (ratio > densityTolerance || ratio < 1 / densityTolerance))) {
            add('DENSITY_MISMATCH', { face, ratios, physicalPixelsPerUnit: record.physicalDensity });
        }
        if (ratios.every(ratio => ratio !== null && ratio > densityTolerance) || ratios.every(ratio => ratio !== null && ratio < 1 / densityTolerance)) {
            add('MIXED_DENSITY', { face, ratios });
        }
    }
    const atlases = rectGroups([...records, ...meshFaceRecords(reader)]);
    for (const atlas of atlases.values()) {
        const groups = [...atlas.values()].sort((a, b) => a.rect[0] - b.rect[0]);
        const inScope = new Set(groups.filter(group => group.entries.some(record => selected.has(record.cube))));
        for (let i = 0; i < groups.length; i++) {
            const group = groups[i], record = group.entries[0];
            if (inScope.has(group) && group.entries.length > 1) {
                if (regionIsIntentional(group, args)) intentionalShares++;
                else add('UNEXPECTED_UV_SHARE', sharedReport(group));
            }
            for (let j = i + 1; j < groups.length; j++) {
                const other = groups[j], otherRecord = other.entries[0];
                if (other.rect[0] > group.rect[2] + padding) break;
                if (other.rect[1] > group.rect[3] + padding || group.rect[1] > other.rect[3] + padding) continue;
                if (!inScope.has(group) && !inScope.has(other)) continue;
                const pair = { faces: [faceId(record), faceId(otherRecord)], uvs: [uvBounds(record), uvBounds(otherRecord)],
                    faceCounts: [group.entries.length, other.entries.length] };
                if (overlaps(group.rect, other.rect)) {
                    add('UV_OVERLAP', { ...pair, ...(record.mesh || otherRecord.mesh ? { meshBoundsOnly: true } : {}) });
                } else if (insideAtlas(group.rect, record.metrics) && insideAtlas(other.rect, record.metrics) &&
                    seamUsesDifferentColors(reader.bitmap(record.metrics), record.metrics, group.rect, other.rect, padding)) {
                    add('CROSS_REGION_BLEED', pair);
                }
            }
        }
    }
    return { ok: true, ...state, logicalResolution: projectUvSize(), cubes: selected.size, faces: local.length,
        density: reportDensity(baseline, args), unreadableSamples: local.filter(record => record.sample?.kind === 'unknown').length,
        intentionalShares, totalIssues, counts, offset, limit, issues };
}

function assignUvDensity(args) {
    const state = checkProject(args);
    const plan = prepareUvAssignment(args);
    if (!plan.ok) return { ...state, ...plan };
    if (args.previewOnly !== false) return { ...plan.preview, ...state, applied: false };
    const result = runTransaction('继承 UV 密度', {
        projectId: state.projectId, expectedRevision: state.revision,
        elements: plan.elements, textures: plan.textures, bitmap: plan.bitmap, uv_mode: plan.uv_mode,
        operation: { ...args, type: 'assign_uv_inherit_density' },
    }, plan.apply);
    return { ...result, ...checkProject({ projectId: state.projectId }) };
}

export function uvTools(z) {
    const scope = {
        ...projectParameters(z), targets: z.array(z.string()).min(1).max(500).optional(),
        includeChildren: z.boolean().optional(), all: z.boolean().optional(),
        excludeDecorations: z.boolean().optional().describe('默认排除装饰标记或长宽高均不超过一单位的方块。纯色和透明采样始终排除。'),
    };
    const read = {
        ...scope, includeLogicalUV: z.boolean().optional(), includePhysicalPixels: z.boolean().optional(),
        densityTolerance: z.number().min(1).max(100).optional(),
        offset: z.number().int().nonnegative().optional(), limit: z.number().int().min(1).max(500).optional(),
    };
    const padding = z.number().int().min(0).max(64).optional().describe('图集中的物理像素安全边距，默认 1。');
    return [{
        name: 'analyze_uv_density',
        description: '统计逐面及盒式 UV 的横纵密度、物理像素倍率和按骨骼的分布，并标出高密度、疑似混素和共享区域。',
        parameters: z.object({ ...read, groupByBone: z.boolean().optional(), includeFaces: z.boolean().optional() }),
        execute: analyzeUvDensity,
    }, {
        name: 'analyze_uv_style',
        description: '从完整工程或指定方块、骨骼的实际贴图采样，统计 UV 密度、布局、色阶与间距，返回可复用的推断风格配置。',
        parameters: z.object({ ...read, roleHints: z.array(z.object({ target: z.string().min(1), role: z.enum(STYLE_ROLES) })).max(100).optional()
            .describe('对采样范围内的方块或骨骼指定部件用途，只影响统计分组。') }),
        execute: analyzeUvStyle,
    }, {
        name: 'assign_uv_inherit_density',
        description: '按参考方块或骨骼继承物理像素密度。可独立分配、复制像素或镜像共享。默认只预览，显式提交使用一次原生撤销。',
        parameters: z.object({
            ...scope, reference: z.string().optional(), faces: z.array(z.enum(FACE_KEYS)).min(1).max(6).optional(),
            mode: z.literal('per_face').optional(), densityMode: z.literal('inherit').optional(),
            independent: z.boolean().optional(), mirror: z.boolean().optional(), padding, uvPolicy: uvStylePolicySchema(z).optional(),
            allowAtlasGrowth: z.boolean().optional(), preserveExistingPixels: z.boolean().optional(), copyPixels: z.boolean().optional(),
            region: z.object({ x: z.number().int().nonnegative(), y: z.number().int().nonnegative(),
                width: z.number().int().positive(), height: z.number().int().positive() }).optional().describe('允许分配的图集区域，单位为物理像素。'),
            previewOnly: z.boolean().optional(),
        }),
        execute: assignUvDensity,
    }, {
        name: 'inspect_uv_quality',
        description: '检查越界、拉伸、重叠、共享、混素、空白采样、串色和像素对齐。可标记有意共享的纯色区域。',
        parameters: z.object({
            ...read, padding, stretchTolerance: z.number().min(1).max(100).optional(), allowSolidColorSharing: z.boolean().optional(),
            intentionalSharedRegions: z.array(z.object({ textureId: z.string(), uv: z.tuple([z.number(), z.number(), z.number(), z.number()]) })).max(500).optional(),
        }),
        execute: inspectUvQuality,
    }];
}

export { createUvReader, cubeFaceRecords, meshFaceRecords, pixelBounds, canWriteBitmap, updateBitmap, verifyBitmapBase };
