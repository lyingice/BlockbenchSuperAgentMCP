import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import * as THREE from 'three';
import { z } from 'zod';
import { facePaintTools } from '../src/face-paint.js';

const tools = Object.fromEntries(facePaintTools(z).map(tool => [tool.name, args => tool.execute(tool.parameters.parse(args))]));
const { get_face_grid: read, paint_face_grid: paint, shade_model_base: shade } = tools;
const target = { target: 'box', face: 'north' };
const pattern = { ...target, rows: ['A.B', 'CDA'], palette: { A: '#ff0000', B: '#00ff00', C: '#0000ff80', D: '#abcdef00' } };
const commit = ({ projectId, revision, textureVersion }) => ({ projectId, expectedRevision: revision, expectedTextureVersion: textureVersion, previewOnly: false });
const sources = new Map();
class Canvas {
    getContext() {
        return {
            createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
            getImageData: () => ({ data: this.data.slice() }),
            putImageData: image => { this.data = image.data.slice(); },
        };
    }
    toDataURL() {
        const source = 'data:image/png;base64,' + sources.size;
        sources.set(source, this);
        return source;
    }
}
class Box {
    constructor(uuid) {
        this.uuid = uuid;
        this.from = [0, 0, 0];
        this.to = [3, 2, 1];
        this.faces = {};
    }
    face(key, uv, rotation = 0, texture = atlas) {
        this.faces[key] = { uv, rotation, texture: texture.uuid, getTexture: () => texture };
    }
}
function texture(uuid) {
    const canvas = Object.assign(new Canvas(), { width: 8, height: 8, data: new Uint8ClampedArray(256) });
    return { uuid, canvas, width: 8, height: 8, getUVWidth: () => 4, getUVHeight: () => 8, source: canvas.toDataURL(), saved: true,
        updateSource(source) { this.source = source; } };
}
class Save {
    constructor({ textures }) { this.before = textures.map(item => [item, item.source, item.saved]); }
}
let box, atlas;
beforeEach(() => {
    sources.clear();
    atlas = texture('a');
    box = new Box('box');
    box.face('north', [1, 1, 2.5, 3]);
    Object.assign(Box, { all: [box], selected: [box] });
    Object.assign(globalThis, { THREE, Project: { uuid: 'project' }, Modes: { selected: { id: 'edit' } }, Format: {},
        Texture: { all: [atlas] }, Cube: Box, Group: class { static all = []; }, Mesh: { all: [] }, Outliner: { elements: Box.all },
        Blockbench: { dispatchEvent() {} }, document: { createElement: () => new Canvas() },
        Undo: { history: [], index: 0,
            initEdit(aspects) { this.aspects = aspects; return new Save(aspects); },
            finishEdit(label) { return this.history.push(label); },
            loadSave(save) { for (const [item, source, saved] of save.before) Object.assign(item, { source, saved }); },
            cancelEdit() {},
        },
    });
});

test('局部字符映射到物理纹素，跳过点号和透明色，仅提交一次位图 Undo', () => {
    atlas.canvas.data.fill(17);
    const before = read(target);
    assert.deepEqual([before.width, before.height], [3, 2]);
    assert.deepEqual(before.rows, ['AAA', 'AAA']);
    const preview = paint(pattern);
    assert.equal(preview.changedPixels, 4);
    assert.equal(preview.textureVersion, before.textureVersion);
    assert.equal(Undo.history.length, 0);
    assert.equal(sources.size, 1);
    assert.equal(paint({ ...pattern, ...commit(before) }).applied, true);
    assert.equal(Undo.history.length, 1);
    assert.equal(Undo.aspects.bitmap, true);
    assert.deepEqual(Undo.aspects.textures, [atlas]);
    const expected = atlas.canvas.data.slice();
    for (const i of [10, 20]) expected.set([255, 0, 0, 255], i * 4);
    expected.set([0, 255, 0, 255], 12 * 4);
    expected.set([0, 0, 255, 128], 18 * 4);
    assert.deepEqual(sources.get(atlas.source).data, expected);
    assert.deepEqual(read(target).rows, ['ABC', 'DBA']);
    assert.throws(() => paint({ ...pattern, ...commit(before) }), { code: 'TEXTURE_VERSION_CONFLICT' });
});

test('矩形 UV 四种旋转及双轴翻转按预期读取，偏移落点一致', () => {
    for (const [i, value] of [10, 11, 12, 18, 19, 20].entries()) atlas.canvas.data.set([i + 1, 0, 0, 255], value * 4);
    for (const [angle, expected] of [[0, '123456'], [90, '415263'], [180, '654321'], [270, '362514']]) {
        box.face('north', [1, 1, 2.5, 3], angle);
        const { rows, palette } = read(target);
        assert.equal([...rows.join('')].map(symbol => palette[symbol][2]).join(''), expected);
    }
    box.face('north', [2.5, 3, 1, 1], 90);
    const grid = read(target);
    assert.deepEqual([grid.width, grid.height], [2, 3]);
    paint({ ...pattern, rows: ['A'], x: 1, y: 2, ...commit(grid) });
    assert.equal(sources.get(atlas.source).data[18 * 4], 255);
});

test('盒式 UV 继承镜像，拒绝非整纹素边界和越界', () => {
    Object.assign(box, { box_uv: true, mirror_uv: true });
    assert.deepEqual(read(target).uv, [4, 1, 1, 3]);
    box.box_uv = false;
    for (const uv of [[1.1, 1, 2, 3], [-1, 0, 2, 3], [0, 0, 1, 9]]) {
        box.face('north', uv);
        assert.throws(() => paint(pattern), { code: 'INVALID_FACE_UV' });
    }
});

test('预览和提交拒绝错误字符、越界、只读及过期参数', () => {
    for (const args of [{ x: 1 }, { rows: ['AA', 'A'] }, { rows: ['X'] }, { palette: { '.': '#ffffff' } }]) {
        assert.throws(() => paint({ ...pattern, ...args }));
    }
    const args = { ...pattern, ...commit(paint(pattern)) };
    for (const field of ['projectId', 'expectedRevision', 'expectedTextureVersion']) {
        assert.throws(() => paint({ ...args, [field]: undefined }), { code: 'PAINT_GUARD_REQUIRED' });
    }
    assert.throws(() => paint({ ...args, expectedRevision: 0 }), { code: 'REVISION_CONFLICT' });
    assert.throws(() => paint({ ...args, projectId: 'other' }), { code: 'PROJECT_CHANGED' });
    atlas.canvas.data[255] = 255;
    assert.throws(() => paint(args), { code: 'TEXTURE_VERSION_CONFLICT' });
    for (const [field, value] of [['layers_enabled', true], ['layers', [{}]], ['mode', 'link'], ['internal', false], ['frameCount', 2]]) {
        atlas[field] = value;
        assert.throws(() => paint(pattern));
        delete atlas[field];
    }
    assert.equal(Undo.aspects, undefined);
});

test('共享检测只保护实际写入的像素，包括未选中方块及 Mesh', () => {
    const second = new Box('second');
    Cube.all.push(second);
    second.face('north', [1.5, 1, 2, 2]);
    assert.equal(paint(pattern).changedPixels, 4);
    second.face('north', [1.49, 1, 2, 2]);
    assert.throws(() => paint(pattern), { code: 'SHARED_FACE_PIXEL' });
    Cube.all.pop();
    Mesh.all.push({ faces: { triangle: { getTexture: () => atlas, uv: { a: [1, 1], b: [1, 2], c: [2, 2] } } } });
    assert.throws(() => paint(pattern), { code: 'SHARED_FACE_PIXEL' });
});

test('方向光使用旋转后法线、量化亮度且保留透明度', () => {
    box.rotation = [0, 180, 0];
    box.face('south', [1, 3, 2.5, 5]);
    atlas.canvas.data.fill(100);
    atlas.canvas.data[10 * 4 + 3] = 0;
    const args = { light: [0, 0, -1], levels: 2, strength: 0.5 };
    const preview = shade(args);
    assert.deepEqual(preview.faces.map(f => f.gain), [0.5, 1]);
    assert.equal(preview.changedPixels, 5);
    assert.equal(atlas.saved, true);
    assert.throws(() => shade({ light: [0, 0, 0] }), { code: 'INVALID_LIGHT' });
    shade({ ...args, ...commit(preview) });
    const data = sources.get(atlas.source).data;
    assert.deepEqual([...data.slice(40, 48)], [100, 100, 100, 0, 50, 50, 50, 100]);
    assert.equal(data[26 * 4], 100);
});

test('禁止祖先锁定的写入及有歧义的着色范围', () => {
    assert.throws(() => shade({ targets: ['box'], all: true }), { code: 'INVALID_PAINT_SCOPE' });
    box.parent = { parent: { locked: true } };
    assert.equal(read(target).height, 2);
    assert.throws(() => paint(pattern), { code: 'TARGET_LOCKED' });
    assert.throws(() => shade({ all: true }), { code: 'TARGET_LOCKED' });
});

test('visualize 预览只返回面局部绘制前后图，提交不含图', () => {
    box.faces.north.rotation = 90;
    atlas.canvas.data.set([1, 2, 3, 4], 18 * 4);
    const args = { ...pattern, rows: ['A'], visualize: true };
    const { content } = paint(args);
    assert.deepEqual(content.map(item => item.type), ['text', 'image', 'image']);
    const preview = JSON.parse(content[0].text);
    assert.equal(preview.changedPixels, 1);
    const [before, after] = content.slice(1).map(item => sources.get('data:image/png;base64,' + item.data));
    assert.deepEqual([before.width, before.height], [2, 3]);
    assert.deepEqual([...before.data.slice(0, 4)], [1, 2, 3, 4]);
    assert.deepEqual([...after.data.slice(0, 4)], [255, 0, 0, 255]);
    assert.equal(atlas.saved, true);
    assert.equal(paint({ ...args, ...commit(preview) }).content, undefined);
});

test('多贴图提交检查整个范围，第二张写入失败时回滚', () => {
    const other = texture('b');
    Texture.all.push(other);
    box.face('south', [0, 0, 1, 1], 0, other);
    for (const item of Texture.all) item.canvas.data.fill(200);
    const args = { light: [0, 1, 0] };
    const preview = shade(args);
    other.canvas.data[0] = 1;
    assert.throws(() => shade({ ...args, ...commit(preview) }), { code: 'TEXTURE_VERSION_CONFLICT' });
    const original = atlas.source;
    other.updateSource = () => { throw new Error('write failed'); };
    assert.throws(() => shade({ ...args, ...commit(shade(args)) }), /write failed/);
    assert.equal(atlas.source, original);
    assert.equal(atlas.saved, true);
    assert.equal(Undo.history.length, 0);
    assert.equal(read(target).palette.A, '#c8c8c8c8');
});
