import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { z } from 'zod';
import { referenceTools, resetReferences } from '../src/reference.js';
import { resetPreviews } from '../src/preview.js';

const prefix = 'data:image/png;base64,';
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const tools = new Map(referenceTools(z).map(t => [t.name, t]));
function run(action, args = {}) {
    const tool = tools.get(`${action}_model_reference`);
    return tool.execute(tool.parameters.parse(args));
}

function raster(width, height, pixel) {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) data.set(pixel(i % width, Math.floor(i / width)), i * 4);
    return { data, width, height };
}

function fixture(t) {
    const state = { decodes: 0, image: raster(4, 4, (x, y) => [255, 255, 255, x < 2 && y === 2 ? 255 : 0]) };
    class Renderer {
        getContext() { return { isContextLost: () => false }; }
        setPixelRatio() {}
        setSize() {}
        setClearColor(_, alpha) { assert.equal(alpha, 0); }
        clear() {}
        render(scene) {
            state.meshes = scene.children.filter(child => child.isMesh).length;
            this.domElement = state.frame;
        }
        dispose() {}
        forceContextLoss() {}
    }
    function canvas() {
        const ctx = {
            drawImage(image) { this.image = image; }, getImageData() { return this.image; },
            createImageData: (w, h) => raster(w, h, () => []), putImageData(image) { state.heatmap = image; },
        };
        ctx.canvas = { getContext: () => ctx, toDataURL: () => prefix + png };
        return ctx.canvas;
    }
    class Cube {
        constructor(uuid) {
            Object.assign(this, { uuid, name: uuid, from: [0, 0, 0], to: [1, 1, 1], rotation: [0, 0, 0], origin: [0, 0, 0], parent: 'root' });
        }
    }
    Cube.all = [new Cube('first'), new Cube('second')];
    Cube.selected = [Cube.all[1]];
    Object.assign(globalThis, {
        Project: { uuid: 'p' }, Format: { rotate_cubes: true }, Modes: { selected: { id: 'edit' } }, Cube,
        Group: class { static all = []; }, THREE: { ...THREE, WebGLRenderer: Renderer },
        document: { createElement: type => type === 'input' ? state.input : canvas() },
        createImageBitmap: async () => { state.decodes++; return { ...state.image, close() {} }; },
    });
    t.after(() => { resetReferences(); resetPreviews(); });
    return state;
}

// 像素由模拟解码器注入，只改 IHDR 尺寸，用于测试进入浏览器解码前的边界检查。
function source(width = 4, height = 4) {
    const bytes = Buffer.from(png, 'base64');
    bytes.writeUInt32BE(width, 16);
    bytes.writeUInt32BE(height, 20);
    return { dataUrl: prefix + bytes.toString('base64') };
}

test('拒绝路径、网络地址、伪 PNG、超出尺寸和字节预算的输入，均不进入解码器', async t => {
    const state = fixture(t);
    for (const args of [{ path: 'x.png' }, { dataUrl: 'https://example.invalid/img.png' }, { dataUrl: 'file:///x.png' },
        { pickFile: true, path: 'x.png' }, { ...source(), alphaThreshold: 0 }, { ...source(), backgroundTolerance: -1 }]) {
        assert.throws(() => run('set', args), z.ZodError);
    }
    for (const args of [{}, { ...source(), pickFile: true }, { dataUrl: prefix + 'YWJj' }, source(0, 1)]) {
        await assert.rejects(run('set', args), { code: 'INVALID_REFERENCE_PNG' });
    }
    for (const args of [source(4097, 1), source(3000, 3000)]) {
        await assert.rejects(run('set', args), { code: 'REFERENCE_TOO_LARGE' });
    }
    state.input = { files: [{ size: 8388609 }], click() { this.onchange(); } };
    await assert.rejects(run('set', { pickFile: true }), { code: 'REFERENCE_TOO_LARGE' });
    assert.equal(state.decodes, 0);
});

test('本地选择只读取作者选中的 PNG，取消不替换，项目缓存有上限', async t => {
    const state = fixture(t);
    const bytes = Buffer.from(source().dataUrl.slice(prefix.length), 'base64');
    state.input = { files: [new Blob([bytes])], click() { this.onchange(); } };
    const owner = Project;
    const ref = await run('set', { pickFile: true });
    assert.equal(ref.pixels, 2);
    state.input.click = function () { this.oncancel(); };
    await assert.rejects(run('set', { pickFile: true }), { code: 'REFERENCE_CANCELLED' });
    assert.equal(run('clear', { referenceId: ref.referenceId }).cleared, true);
    await run('set', source());
    for (let i = 0; i < 4; i++) {
        globalThis.Project = { ...owner };
        await run('set', source());
    }
    globalThis.Project = owner;
    assert.equal(run('clear').cleared, false);
});

test('透明白色前景、白底容差、空图拒绝与旧参考保留', async t => {
    const state = fixture(t);
    const ref = await run('set', source());
    assert.equal(ref.pixels, 2);
    assert.deepEqual(ref.warnings, []);
    state.image = raster(4, 4, x => [255 - x, 255, 255, 255]);
    await assert.rejects(run('set', source()), { code: 'EMPTY_SILHOUETTE' });
    assert.equal(run('clear', { referenceId: ref.referenceId }).cleared, true);
    const white = await run('set', { ...source(), backgroundTolerance: 2 });
    assert.equal(white.pixels, 4);
    assert.match(white.warnings.join(''), /白发白底/);
    state.image = raster(4, 4, () => [0, 0, 0, 0]);
    await assert.rejects(run('set', source()), { code: 'EMPTY_SILHOUETTE' });
});

test('按项目实例绑定，替换、清空、重置及切换项目时拒绝过期导入', async t => {
    fixture(t);
    const owner = Project;
    const old = await run('set', source());
    const current = await run('set', source());
    assert.throws(() => run('clear', { referenceId: old.referenceId }), { code: 'REFERENCE_NOT_FOUND' });
    const pending = run('set', source());
    globalThis.Project = { ...owner };
    await assert.rejects(pending, { code: 'REFERENCE_PROJECT_CHANGED' });
    assert.throws(() => run('compare'), { code: 'REFERENCE_NOT_FOUND' });
    assert.equal(run('clear').cleared, false);
    globalThis.Project = owner;
    assert.equal(run('clear', { referenceId: current.referenceId }).cleared, true);
    const inflight = run('set', source());
    resetReferences();
    await assert.rejects(inflight, { name: 'AbortError' });
    assert.equal(run('clear').cleared, false);
});

test('局部透明渲染后等比对齐，热图各区域与 IoU 吻合，空模型不计分', async t => {
    const state = fixture(t);
    await run('set', source());
    state.frame = raster(64, 64, (x, y) => [0, 0, 0, x >= 5 && x < 45 && y >= 10 && y < 30 ? 255 : 0]);
    const result = run('compare', { targets: ['first'], size: 64, view: 'right' });
    const same = JSON.parse(result.content[0].text);
    assert.equal(same.iou, 1);
    assert.equal(same.unionPixels, 2048);
    assert.equal(same.framing.cameras[0].view, 'right');
    assert.deepEqual(same.targetIds, ['first']);
    assert.equal(state.meshes, 1);
    assert.equal(result.content[1].mimeType, 'image/png');
    state.frame = raster(64, 64, (x, y) => [0, 0, 0, x < 10 && y < 20 ? 255 : 127]);
    const diff = JSON.parse(run('compare', { size: 64 }).content[0].text);
    assert.equal(diff.iou, 1 / 3);
    assert.equal(diff.missingPixels, 1024);
    assert.equal(diff.extraPixels, 1024);
    assert.equal(diff.intersectionPixels, 1024);
    const rgb = (x, y) => [...state.heatmap.data.slice(4 * (y * 64 + x), 4 * (y * 64 + x) + 3)];
    assert.deepEqual(rgb(0, 32), diff.legend.missing);
    assert.deepEqual(rgb(32, 0), diff.legend.extra);
    assert.deepEqual(rgb(32, 32), diff.legend.overlap);
    state.frame = raster(64, 64, () => []);
    assert.throws(() => run('compare', { size: 64 }), { code: 'EMPTY_SILHOUETTE' });
});
