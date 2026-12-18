import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { z } from 'zod';
import { installProjectState, projectState, runTransaction } from '../src/transaction.js';
import { prepareFaceUvInheritance, prepareUvAssignment, uvTools } from '../src/uv.js';

const KEYS = ['north', 'south', 'east', 'west', 'up', 'down'];
const RED = [200, 20, 15, 255];
const BLUE = [25, 40, 200, 255];
const PAINTED = [50, 45, 50, 128];
const PNG = 'data:image/png;base64,';
const exported = new Map();

class Bitmap {
    #pixels;
    constructor(width, height) {
        this.width = width;
        this.height = height;
    }
    pixels() {
        this.#pixels ??= new Uint8ClampedArray(this.width * this.height * 4);
        return this.#pixels;
    }
    getContext() {
        const createImageData = (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) });
        return {
            createImageData,
            getImageData: (x, y, width, height) => {
                const image = createImageData(width, height);
                for (let row = 0; row < height; row++) {
                    const start = ((y + row) * this.width + x) * 4;
                    image.data.set(this.pixels().subarray(start, start + width * 4), row * width * 4);
                }
                return image;
            },
            putImageData: ({ width, height, data }, x, y) => {
                for (let row = 0; row < height; row++) {
                    this.pixels().set(data.subarray(row * width * 4, (row + 1) * width * 4), ((y + row) * this.width + x) * 4);
                }
            },
        };
    }
    toDataURL() {
        const source = `${PNG}${exported.size}`;
        exported.set(source, this);
        return source;
    }
    get(x, y) {
        const start = (y * this.width + x) * 4;
        return Array.from(this.pixels().subarray(start, start + 4));
    }
    set(x, y, color) {
        this.pixels().set(color, (y * this.width + x) * 4);
    }
}

class Atlas {
    static all = [];
    static getDefault() { return this.all[0]; }
    constructor(uuid, width, height, uvWidth, uvHeight) {
        Object.assign(this, { uuid, name: uuid, width, height, uv_width: uvWidth, uv_height: uvHeight, saved: true, internal: true });
        this.canvas = new Bitmap(width, height);
        this.source = this.canvas.toDataURL();
        Atlas.all.push(this);
    }
    getUVWidth() { return Format.per_texture_uv_size ? this.uv_width : Project.texture_width; }
    getUVHeight() { return Format.per_texture_uv_size ? this.uv_height : Project.texture_height; }
    updateSource(source) { this.source = source; }
    image() { return exported.get(this.source); }
}

class Bone {
    static all = [];
    static multi_selected = [];
    constructor(name) {
        this.uuid = this.name = name;
        this.children = [];
        Bone.all.push(this);
    }
}

class Box {
    static all = [];
    static selected = [];
    constructor(name, properties = {}) {
        Object.assign(this, { uuid: name, name, from: [0, 0, 0], to: [2, 2, 1], autouv: 0, parent: 'root' }, properties);
        this.faces = Object.fromEntries(KEYS.map(key => [key, {
            texture: null, uv: [0, 0, 0, 0], rotation: 0,
            getTexture: () => {
                const entry = this.faces[key].texture;
                if (entry === null) return null;
                if (Format.per_group_texture && this.parent?.texture) return Atlas.all.find(atlas => atlas.uuid === this.parent.texture);
                if (Format.single_texture) return Atlas.getDefault();
                return Atlas.all.find(atlas => atlas.uuid === entry);
            },
        }]));
    }
    addTo(parent) { this.parent = parent; }
    init() {
        Box.all.push(this);
        this.parent?.children?.push(this);
        return this;
    }
    set(face, atlas, uv, rotation = 0) {
        Object.assign(this.faces[face], { texture: atlas.uuid, uv, rotation });
        return this;
    }
}

class UndoSave {
    constructor(aspects) {
        this.elements = new Map(aspects.elements.map(cube => [cube, {
            autouv: cube.autouv, box_uv: cube.box_uv,
            faces: Object.fromEntries(KEYS.map(key => {
                const { texture, uv, rotation } = cube.faces[key];
                return [key, { texture, uv: [...uv], rotation }];
            })),
        }]));
        this.textures = new Map((aspects.textures ?? []).map(texture => [texture, {
            source: texture.source, uv_width: texture.uv_width, uv_height: texture.uv_height, saved: texture.saved,
        }]));
        if (aspects.uv_mode) this.uv_mode = [Project.texture_width, Project.texture_height];
    }
}

let stopState;
function reset() {
    exported.clear();
    Atlas.all = [];
    Bone.all = [];
    Bone.multi_selected = [];
    Box.all = [];
    Box.selected = [];
    const events = new Map();
    Object.assign(globalThis, {
        Texture: Atlas, Cube: Box, Group: Bone, Mesh: { all: [] },
        Format: { per_texture_uv_size: true, optional_box_uv: true, box_uv_float_size: true },
        Project: { uuid: 'test', texture_width: 16, texture_height: 16, saved: true },
        Modes: { selected: { id: 'edit' } }, Outliner: { get elements() { return Box.all; } },
        document: { createElement: () => new Bitmap() },
        Blockbench: {
            on(event, fn) { events.set(event, fn); },
            removeListener(event) { events.delete(event); },
            dispatchEvent(event) { events.get(event)?.(); },
        },
        Undo: {
            history: [], index: 0,
            initEdit(aspects) { return this.current_save = new UndoSave(aspects); },
            finishEdit(label, aspects) {
                const entry = { before: this.current_save, after: new UndoSave(aspects), label };
                this.history.push(entry);
                delete this.current_save;
                this.index++;
                Blockbench.dispatchEvent('finished_edit');
                return entry;
            },
            loadSave(save, other) {
                Box.all = Box.all.filter(cube => !other.elements.has(cube) || save.elements.has(cube));
                for (const [cube, { autouv, box_uv, faces }] of save.elements) {
                    Object.assign(cube, { autouv, box_uv });
                    for (const key of KEYS) Object.assign(cube.faces[key], faces[key]);
                }
                for (const [texture, copy] of save.textures) Object.assign(texture, copy);
                if (save.uv_mode) [Project.texture_width, Project.texture_height] = save.uv_mode;
            },
            cancelEdit() { delete this.current_save; },
            undo() {
                const edit = this.history[--this.index];
                this.loadSave(edit.before, edit.after);
                Blockbench.dispatchEvent('undo');
            },
        },
    });
    stopState = installProjectState();
}

afterEach(() => stopState?.());

function tool(name, values) {
    const entry = uvTools(z).find(definition => definition.name === name);
    return entry.execute(entry.parameters.parse(values));
}

function fill(bitmap, x, y, width, height, pixel) {
    for (let row = y; row < y + height; row++) {
        for (let column = x; column < x + width; column++) bitmap.set(column, row, typeof pixel === 'function' ? pixel(column, row) : pixel);
    }
}

function prepareNewTarget(atlas, properties = {}) {
    return new Box('target', properties).set('north', atlas, [0, 0, 0, 0]);
}

function applyPlan(plan, fresh = []) {
    assert.equal(plan.ok, true, JSON.stringify(plan));
    return runTransaction('UV 测试', { ...plan, outliner: fresh.length > 0 }, tx => {
        fresh.forEach(cube => tx.createCube(cube, 'root'));
        return plan.apply(tx);
    });
}

test('按贴图真实 UV 尺寸和旋转统计密度，过滤纯色取样和装饰', () => {
    reset();
    const atlas = new Atlas('atlas', 16, 16, 8, 16);
    const bone = new Bone('Head');
    const reference = new Box('reference', { to: [2, 4, 1], parent: bone }).set('north', atlas, [4, 0, 0, 4], 90).init();
    fill(atlas.canvas, 0, 0, 8, 4, (x, y) => (x + y) % 2 ? RED : BLUE);
    new Box('solid', { parent: bone, to: [0.25, 0.25, 1] }).set('north', atlas, [4, 0, 4.5, 1]).init();
    atlas.canvas.set(8, 0, RED);
    new Box('decoration', { parent: bone, decoration: true }).set('east', atlas, [5, 0, 8, 8]).init();
    fill(atlas.canvas, 10, 0, 6, 8, (x, y) => (x + y) % 2 ? RED : BLUE);
    const result = tool('analyze_uv_density', { targets: [bone.uuid], includeFaces: true });
    assert.deepEqual(result.logicalResolution, [16, 16]);
    assert.deepEqual(result.textures[0].logicalSize, [8, 16]);
    assert.deepEqual(result.textures[0].quantizationStep, [0.5, 1]);
    assert.deepEqual(result.density.physicalPixelsPerUnit, [2, 2]);
    assert.deepEqual(result.density.logicalUvPerUnit, [2, 1]);
    assert.equal(result.density.sampleCount, 1);
    assert.equal(result.samples.solid, 1);
    assert.equal(result.byBone[0].boneId, bone.uuid);
    assert.deepEqual(result.faces.find(face => face.cubeId === reference.uuid).mirrored, [true, false]);
    assert.ok(result.highDensityRegions.some(face => face.cubeId === 'decoration'));
    assert.equal(tool('analyze_uv_density', { targets: [bone.uuid], includeLogicalUV: false }).density.logicalUvPerUnit, undefined);
});

test('独立布局复制像素，避让未分配绘画、网格及旧 UV，并支持跨贴图旋转', () => {
    reset();
    const source = new Atlas('source', 8, 8, 4, 8);
    const atlas = new Atlas('targetAtlas', 16, 16, 16, 8);
    const reference = new Box('reference', { to: [2, 4, 1] }).set('north', source, [2, 0, 0, 4], 90).init();
    fill(source.canvas, 0, 0, 4, 4, (x, y) => (x + y) % 2 ? RED : BLUE);
    atlas.canvas.set(6, 0, PAINTED);
    Mesh.all.push({ faces: { polygon: { texture: atlas.uuid, getTexture: () => atlas, uv: { a: [0, 0], b: [4, 0], c: [4, 2] } } } });
    const target = prepareNewTarget(atlas, { to: [2, 2, 1] }).set('south', atlas, [7, 0, 10, 1]);
    const plan = prepareFaceUvInheritance({ cube: target, face: 'north', referenceCube: reference, layout: 'independent',
        region: { x: 0, y: 0, width: 16, height: 6 }, padding: 1 });
    assert.equal(plan.ok, true, JSON.stringify(plan));
    assert.equal(plan.bitmap, true);
    assert.deepEqual(plan.elements, []);
    assert.deepEqual(plan.textures, [atlas]);
    assert.deepEqual(plan.preview.faces[0].pixelSize, [4, 2]);
    assert.equal(plan.preview.faces[0].rotation, 90);
    assert.ok(plan.preview.faces[0].uv[0] > plan.preview.faces[0].uv[2]);
    assert.equal(atlas.image(), atlas.canvas);
    const result = applyPlan(plan, [target]);
    const [u1, v1, u2, v2] = target.faces.north.uv;
    assert.ok(u2 >= 11 || v1 * 2 >= 5);
    assert.deepEqual(result.faces[0].uv, target.faces.north.uv);
    assert.equal(target.faces.north.texture, atlas.uuid);
    assert.deepEqual(atlas.image().get(6, 0), PAINTED);
    assert.deepEqual(atlas.image().get(u2, v1 * 2), RED);
    assert.deepEqual(atlas.image().get(u1 - 1, v2 * 2 - 1), BLUE);
    assert.equal(Undo.history.length, 1);
    Undo.undo();
    assert.equal(atlas.image(), atlas.canvas);
    assert.ok(!Box.all.includes(target));
});

test('镜像共享保留贴图和直角旋转，未修改盒式展开的其他面', () => {
    reset();
    const atlas = new Atlas('atlas', 16, 16, 16, 16);
    const reference = new Box('reference').set('up', atlas, [1, 2, 3, 6], 90).init();
    const target = new Box('target', { to: [2, 3, 1], box_uv: true, uv_offset: [2.5, 4], mirror_uv: true })
        .set('north', atlas, [0, 0, 0, 0]).set('south', atlas, [0, 0, 0, 0]).init();
    const plan = prepareFaceUvInheritance({ cube: target, face: 'north', referenceCube: reference, referenceFace: 'up', layout: 'mirror' });
    assert.equal(plan.ok, true);
    assert.equal(plan.bitmap, false);
    assert.deepEqual(plan.elements, [target]);
    assert.deepEqual(plan.preview.faces[0].uv, [1, 6, 3, 2]);
    applyPlan(plan);
    assert.deepEqual(target.faces.south.uv, [8.5, 5, 6.5, 8]);
    assert.equal(target.box_uv, false);
    assert.equal(target.faces.north.rotation, 90);
    assert.deepEqual(target.faces.north.uv, [1, 6, 3, 2]);
    assert.equal(atlas.image(), atlas.canvas);
});

test('默认预览，空间不足不创建撤销，显式扩容保持倍率和旧像素', () => {
    reset();
    Format.per_texture_uv_size = false;
    Project.texture_width = 2;
    Project.texture_height = 4;
    const atlas = new Atlas('atlas', 4, 4, 2, 4);
    const reference = new Box('reference', { to: [2, 4, 1] }).set('north', atlas, [0, 0, 2, 4]).init();
    fill(atlas.canvas, 0, 0, 4, 4, (x, y) => (x + y) % 2 ? RED : BLUE);
    const target = prepareNewTarget(atlas).init();
    const args = { targets: [target.uuid], reference: reference.uuid, faces: ['north'], padding: 0 };
    const noSpace = tool('assign_uv_inherit_density', { ...args, previewOnly: false });
    assert.equal(noSpace.code, 'UV_NO_SPACE');
    assert.deepEqual(noSpace.atlasSize, [4, 4]);
    assert.equal(Undo.history.length, 0);
    const preview = tool('assign_uv_inherit_density', { ...args, allowAtlasGrowth: true });
    assert.equal(preview.applied, false);
    assert.equal(preview.uv_mode, true);
    assert.equal(preview.textures[0].grown, true);
    assert.equal(Undo.history.length, 0);
    const applied = tool('assign_uv_inherit_density', { ...args, allowAtlasGrowth: true, previewOnly: false, projectId: preview.projectId, expectedRevision: preview.revision });
    assert.equal(applied.applied, true);
    assert.ok(projectState().revision > preview.revision);
    assert.deepEqual(applied.textures[0].pixelsPerLogicalUV, [2, 1]);
    assert.deepEqual([Project.texture_width, Project.texture_height], applied.textures[0].logicalSize);
    assert.deepEqual(atlas.image().get(3, 3), atlas.canvas.get(3, 3));
    Undo.undo();
    assert.deepEqual([Project.texture_width, Project.texture_height], [2, 4]);
    assert.equal(atlas.image(), atlas.canvas);
    assert.deepEqual(target.faces.north.uv, [0, 0, 0, 0]);
    assert.throws(() => tool('assign_uv_inherit_density', { ...args, expectedRevision: preview.revision }), { code: 'REVISION_CONFLICT' });
});

test('同一 Undo 内分别规划的独立面重算后不会抢占同一块图集', () => {
    reset();
    const atlas = new Atlas('atlas', 12, 12, 12, 12);
    const reference = new Box('reference').set('north', atlas, [0, 0, 2, 2]).init();
    fill(atlas.canvas, 0, 0, 2, 2, RED);
    const a = prepareNewTarget(atlas);
    const b = new Box('b').set('north', atlas, [0, 0, 0, 0]);
    const options = { face: 'north', referenceCube: reference, layout: 'independent', pixelsPerUnit: [1, 1.5] };
    const first = prepareFaceUvInheritance({ ...options, cube: a });
    const second = prepareFaceUvInheritance({ ...options, cube: b });
    assert.deepEqual(first.preview.faces[0].uv, second.preview.faces[0].uv);
    assert.deepEqual(first.preview.faces[0].pixelSize, [2, 3]);
    runTransaction('两个新面', { outliner: true, elements: [], textures: [atlas], bitmap: true }, tx => {
        tx.createCube(a, 'root');
        tx.createCube(b, 'root');
        first.apply(tx);
        second.apply(tx);
    });
    assert.notDeepEqual(a.faces.north.uv, b.faces.north.uv);
    for (const cube of [a, b]) {
        assert.deepEqual(atlas.image().get(...cube.faces.north.uv.slice(0, 2)), RED);
    }
    assert.equal(Undo.history.length, 1);
    assert.equal(prepareFaceUvInheritance({ ...options, cube: a, pixelsPerUnit: [1, -1] }).code, 'INVALID_UV_DENSITY');
});

test('共享层的后续动画帧也阻止独立分配覆盖绘画', () => {
    reset();
    const atlas = new Atlas('atlas', 4, 8, 4, 4);
    atlas.frameCount = 2;
    const reference = new Box('reference', { to: [1, 1, 1] }).set('north', atlas, [0, 0, 1, 1]).init();
    const target = prepareNewTarget(atlas, { to: [1, 1, 1] });
    atlas.canvas.set(0, 0, RED);
    atlas.canvas.set(0, 4, BLUE);
    atlas.canvas.set(1, 4, PAINTED);
    const analyzed = tool('analyze_uv_density', { targets: [reference.uuid], excludeDecorations: false });
    assert.equal(analyzed.samples.solid, 1);
    assert.equal(analyzed.density.sampleCount, 0);
    const args = { cube: target, face: 'north', referenceCube: reference, layout: 'independent', copyPixels: false, padding: 0,
        region: { x: 1, y: 0, width: 1, height: 1 } };
    assert.equal(prepareFaceUvInheritance(args).code, 'UV_NO_SPACE');
    assert.equal(prepareFaceUvInheritance({ ...args, preserveExistingPixels: false }).ok, true);
});

test('质量检查定位越界、像素未对齐、空白、共享、重叠、串色和密度异常', () => {
    reset();
    const atlas = new Atlas('atlas', 16, 16, 16, 16);
    const make = (name, uv, properties) => new Box(name, properties).set('north', atlas, uv).init();
    const unaligned = make('bounds', [-0.25, 0, 0.75, 1]);
    const blank = make('blank', [10, 10, 12, 12]);
    const solid = make('solid', [2, 0, 4, 2]);
    make('share', [4, 2, 2, 0]);
    fill(atlas.canvas, 2, 0, 2, 2, RED);
    make('bleed', [4, 0, 6, 2]);
    fill(atlas.canvas, 4, 0, 2, 2, BLUE);
    make('overlap', [5, 1, 6, 3]);
    for (let i = 0; i < 3; i++) {
        make(`baseline${i}`, [i * 3, 4, i * 3 + 2, 6]);
        fill(atlas.canvas, i * 3, 4, 2, 2, (x, y) => (x + y) % 2 ? RED : BLUE);
    }
    make('stretched', [0, 8, 8, 10]);
    fill(atlas.canvas, 0, 8, 8, 2, (x, y) => (x + y) % 2 ? RED : BLUE);
    make('mixed', [8, 0, 16, 8]);
    fill(atlas.canvas, 8, 0, 8, 8, (x, y) => (x + y) % 2 ? RED : BLUE);
    const result = tool('inspect_uv_quality', {});
    for (const code of ['UV_OUT_OF_BOUNDS', 'PIXEL_MISALIGNED', 'BLANK_SAMPLE', 'UNEXPECTED_UV_SHARE', 'UV_OVERLAP',
        'CROSS_REGION_BLEED', 'UV_STRETCHED', 'DENSITY_MISMATCH', 'MIXED_DENSITY']) {
        assert.ok(result.counts[code], `${code} ${JSON.stringify(result.counts)}`);
    }
    const marked = tool('inspect_uv_quality', { targets: [solid.uuid], intentionalSharedRegions: [{ textureId: atlas.uuid, uv: [2, 0, 4, 2] }] });
    assert.equal(marked.intentionalShares, 1);
    assert.equal(marked.counts.UNEXPECTED_UV_SHARE, undefined);
    const paged = tool('inspect_uv_quality', { targets: [unaligned.uuid, blank.uuid], offset: 1, limit: 1 });
    assert.equal(paged.issues.length, 1);
    assert.equal(paged.totalIssues, 3);
    assert.equal(paged.issues[0].code, 'PIXEL_MISALIGNED');
});

test('纯色参考不提供密度，支持项目纹理倍率和父级绑定', () => {
    reset();
    Format.per_group_texture = true;
    const atlas = new Atlas('atlas', 16, 16, 8, 8);
    const targetAtlas = new Atlas('targetAtlas', 16, 16, 16, 8);
    const targetBone = new Bone('targetBone');
    targetBone.texture = targetAtlas.uuid;
    const source = new Box('reference', { to: [0.25, 0.25, 1] }).set('north', atlas, [0, 0, 0.5, 0.5]).init();
    atlas.canvas.set(0, 0, RED);
    const target = prepareNewTarget(atlas);
    const spec = { cube: target, face: 'north', referenceCube: source, parent: targetBone };
    const planned = prepareFaceUvInheritance({ ...spec, layout: 'independent' });
    assert.equal(planned.ok, true);
    assert.deepEqual(planned.preview.faces[0].pixelSize, [2, 4]);
    assert.deepEqual(planned.preview.faces[0].densityBasis, ['texture_scale', 'texture_scale']);
    assert.equal(planned.preview.faces[0].textureId, targetAtlas.uuid);
    assert.equal(prepareFaceUvInheritance(spec).code, 'SHARED_TEXTURE_MISMATCH');
    target.init();
    const plan = prepareUvAssignment({ targets: [target.uuid], reference: source.uuid, faces: ['north'], independent: false });
    assert.equal(plan.ok, true);
    assert.equal(plan.bitmap, false);
});

test('事务后续操作失败时，新方块、位图和工程 UV 尺寸一并回滚', () => {
    reset();
    Format.per_texture_uv_size = false;
    Project.texture_width = Project.texture_height = 2;
    const atlas = new Atlas('atlas', 2, 2, 2, 2);
    fill(atlas.canvas, 0, 0, 2, 2, RED);
    const source = new Box('reference').set('north', atlas, [0, 0, 2, 2]).init();
    const target = prepareNewTarget(atlas);
    const args = { cube: target, face: 'north', referenceCube: source, layout: 'independent', allowAtlasGrowth: true, padding: 0 };
    const plan = prepareFaceUvInheritance(args);
    assert.equal(plan.ok, true);
    assert.equal(plan.uv_mode, true);
    assert.throws(() => runTransaction('批量 UV 编辑', { ...plan, outliner: true }, tx => {
        tx.createCube(target, 'root');
        assert.equal(plan.apply(tx).applied, true);
        throw new Error('扩容后的后续操作失败');
    }), /扩容后的后续操作失败/);
    assert.deepEqual(Box.all, [source]);
    assert.equal(atlas.image(), atlas.canvas);
    assert.deepEqual([Project.texture_width, Project.texture_height], [2, 2]);
    assert.equal(Undo.history.length, 0);
});

test('贴图解码完成前拒绝覆盖判断，镜像共享仍可预览', () => {
    reset();
    const atlas = new Atlas('atlas', 8, 8, 8, 8);
    const source = new Box('reference').set('north', atlas, [0, 0, 2, 2]).init();
    const target = prepareNewTarget(atlas);
    const args = { cube: target, face: 'north', referenceCube: source, padding: 0 };
    atlas.img = { complete: false };
    assert.equal(prepareFaceUvInheritance({ ...args, layout: 'independent', copyPixels: false }).code, 'BITMAP_UNREADABLE');
    assert.equal(prepareFaceUvInheritance({ ...args, layout: 'mirror' }).ok, true);
});
