import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, beforeEach, test } from 'node:test';
import * as THREE from 'three';
import { z } from 'zod';
import { geometryFor } from '../src/geometry.js';
import { authorGapTechnique, knowledgeTools } from '../src/knowledge.js';
import { modelingTools } from '../src/modeling.js';
import { prepareFaceUvInheritance, uvTools } from '../src/uv.js';

const red = [198, 20, 17, 255];
const blue = [15, 53, 235, 255];
const purple = [127, 33, 76, 182];
const bitmaps = new Map();
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'ysm-uv-adapt-test-'));
const tools = new Map([...uvTools(z), ...knowledgeTools(z), ...modelingTools(z)].map(tool => [tool.name, tool]));
const call = (name, args = {}) => {
    const tool = tools.get(name);
    return tool.execute(tool.parameters.parse(args));
};

class Bitmap {
    get data() { return this.pixels ??= new Uint8ClampedArray(this.width * this.height * 4); }
    paint(x, y, rgba) { this.data.set(rgba, (y * this.width + x) * 4); }
    getContext() {
        const createImageData = (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) });
        return {
            createImageData,
            getImageData: (x, y, width, height) => {
                const result = createImageData(width, height);
                for (let row = 0; row < height; row++) {
                    const start = ((y + row) * this.width + x) * 4;
                    result.data.set(this.data.subarray(start, start + width * 4), row * width * 4);
                }
                return result;
            },
            putImageData: ({ width, height, data }, x, y) => {
                for (let row = 0; row < height; row++) {
                    this.data.set(data.subarray(row * width * 4, (row + 1) * width * 4), ((y + row) * this.width + x) * 4);
                }
            },
        };
    }
    toDataURL() {
        const url = `data:image/png;base64,fixture-${bitmaps.size}`;
        bitmaps.set(url, this);
        return url;
    }
}

function atlas(uuid, width = 32, height = 16, uvWidth = 16, uvHeight = height) {
    const canvas = Object.assign(new Bitmap(), { width, height });
    const texture = { uuid, name: uuid, width, height, internal: true, canvas, source: canvas.toDataURL(),
        getUVWidth: () => uvWidth, getUVHeight: () => uvHeight,
        updateSource(source) { this.source = source; this.canvas = bitmaps.get(source); } };
    Texture.all.push(texture);
    return texture;
}

function checker(texture, [left, top, right, bottom]) {
    for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) texture.canvas.paint(x, y, (x + y) % 2 ? red : blue);
    }
}

class Bone {
    static all = [];
    static multi_selected = [];
    constructor(uuid, origin = [0, 0, 0], rotation = [0, 0, 0], parent = 'root') {
        Object.assign(this, { uuid, name: uuid, origin, rotation, parent, children: [] });
        parent.children?.push(this);
        Bone.all.push(this);
    }
}

class Box {
    static all = [];
    static selected = [];
    constructor(spec) {
        Object.assign(this, { from: [0, 0, 0], to: [4, 4, 1], rotation: [0, 0, 0], origin: [0, 0, 0], parent: 'root' }, spec);
        this.faces = Object.fromEntries(['north', 'south', 'east', 'west', 'up', 'down'].map(name => [name, {
            texture: null, uv: [0, 0, 0, 0], rotation: 0, ...spec.faces?.[name],
            getTexture() { return Texture.all.find(texture => texture.uuid === this.texture); },
        }]));
    }
    addTo(parent) { this.parent = parent; }
    init() {
        Box.all.push(this);
        this.parent.children?.push(this);
        return this;
    }
}

function box(uuid, texture, uv, spec = {}) {
    return new Box({ uuid, name: uuid, ...spec, faces: { north: { texture: texture?.uuid, uv, rotation: spec.uvRotation ?? 0 } } }).init();
}

beforeEach(() => {
    bitmaps.clear();
    Box.all = [];
    Box.selected = [];
    Bone.all = [];
    Bone.multi_selected = [];
    const format = { per_texture_uv_size: true, optional_box_uv: true, box_uv_float_size: true, euler_order: 'ZYX', rotate_cubes: true, bone_rig: true };
    Object.assign(globalThis, {
        THREE, Cube: Box, Group: Bone, Mesh: { all: [] }, Texture: { all: [] }, Format: format, Formats: { sample: format },
        Project: { uuid: 'active-fixture', texture_width: 32, texture_height: 32, saved: true }, Modes: { selected: { id: 'edit' } },
        Outliner: { get elements() { return Box.all; } }, document: { createElement: () => new Bitmap() },
        SystemInfo: { user_data_directory: home }, requireNativeModule: name => name === 'fs' ? fs : path,
        Blockbench: { dispatchEvent() {} },
        Undo: {
            history: [], index: 0,
            initEdit() { return this.current_save = {}; },
            finishEdit(label) {
                delete this.current_save;
                this.index++;
                const entry = { label };
                this.history.push(entry);
                return entry;
            },
        },
    });
});

after(() => fs.rmSync(home, { recursive: true, force: true }));

test('从图集像素统计主体与装饰、物理倍率、共享翻转和色阶，并跨贴图复用配置', () => {
    const texture = atlas('non-square-scale');
    const clothing = new Bone('clothing');
    const source = box('source', texture, [0, 0, 4, 4], { parent: clothing });
    box('mirror', texture, [4, 0, 0, 4], { parent: clothing });
    box('pattern', texture, [5, 0, 8, 4], { parent: clothing, to: [1, 1, 1] });
    box('solid', texture, [9, 0, 9.5, 1], { parent: clothing, to: [0.25, 0.25, 0.25] });
    box('sheer', texture, [10, 0, 12, 4], { parent: clothing, to: [4, 4, 0.05] });
    box('unknown', null, [0, 0, 3, 1], { parent: clothing });
    checker(texture, [0, 0, 8, 4]);
    checker(texture, [10, 0, 16, 4]);
    texture.canvas.paint(18, 0, red);
    checker(texture, [20, 0, 23, 4]);
    texture.canvas.paint(27, 9, purple);
    Box.selected.push(source);
    const result = call('analyze_uv_style');
    assert.equal(result.totalCubes, 6);
    assert.deepEqual(result.profile.logicalResolution, [32, 32]);
    assert.deepEqual(result.profile.physicalResolution, [32, 16]);
    assert.deepEqual(result.profile.mainDensity, [2, 1]);
    assert.deepEqual(result.profile.uvStep, [0.5, 1]);
    assert.equal(result.profile.minimumFacePixels, 1);
    assert.equal(result.profile.preferredUVMode, 'per_face');
    assert.equal(result.profile.authorReviewed, false);
    assert.equal(result.profile.source, 'observed_uv');
    assert.equal(result.mainDensity.sampleCount, 1);
    assert.equal(result.assignments.independentRatio, 3 / 5);
    assert.equal(result.assignments.mirrorRatio, 1 / 5);
    assert.deepEqual(result.samples, { pattern: 4, solid: 1, blank: 0, unknown: 1 });
    assert.equal(result.byBone[0].boneId, clothing.uuid);
    assert.equal(result.byRole.find(row => row.role === 'decoration').highDensityFaces, 1);
    assert.equal(result.byRole.find(row => row.role === 'transparent_sheet').faces, 1);
    assert.equal(result.solidRegions[0].rgba.join(','), red.join(','));
    assert.equal(result.palette.sampledVisiblePixels, 69);
    assert.equal(result.palette.colors.length, 2);
    assert.ok(result.spacing.some(entry => entry.value === 1));
    assert.equal(call('analyze_uv_style', { targets: [clothing.uuid] }).profile.profileId, result.profile.profileId);
    const hinted = call('analyze_uv_style', { roleHints: [{ target: 'pattern', role: 'pattern_overlay' }] });
    assert.deepEqual(hinted.profile.roleDensities.pattern_overlay.density, [6, 4]);
    assert.equal(hinted.byRole.find(row => row.role === 'pattern_overlay').highDensityFaces, 1);
    assert.deepEqual(hinted.profile.mainDensity, result.profile.mainDensity);

    const targetTexture = atlas('other-atlas');
    const fresh = box('fresh', targetTexture, [0, 0, 0, 0], { to: [2, 2, 1] });
    const policy = { mode: 'inherit_author_style', reference: source.uuid, profile: JSON.parse(JSON.stringify(result.profile)), role: 'decoration' };
    const preview = call('assign_uv_inherit_density', { targets: [fresh.uuid], faces: ['north'], uvPolicy: policy });
    assert.equal(preview.ok, true, JSON.stringify(preview));
    assert.deepEqual(preview.faces[0].pixelSize, [12, 8]);
    assert.equal(preview.faces[0].style.highDensityException, true);
    assert.equal(preview.faces[0].style.profileId, result.profile.profileId);
    assert.deepEqual(preview.faces[0].densityBasis, ['profile_role_face', 'profile_role_face']);
    assert.equal(Undo.history.length, 0);
    assert.deepEqual(fresh.faces.north.uv, [0, 0, 0, 0]);

    const combo = call('adaptive_vertex_extrude', { source: source.uuid, axis: 'local_z', length: 1,
        uvPolicy: { ...policy, role: 'body', copyPixels: false } });
    assert.equal(combo.uv.faces, 1);
    assert.equal(Undo.history.length, 1);
});

test('独立分配避开旧 UV 和未分配内容，检查全部未授权像素并保护隐藏图层', () => {
    const texture = atlas('atlas', 12, 8, 12);
    const source = box('source', texture, [0, 0, 4, 4]);
    const another = box('shared', texture, [4, 0, 0, 4]);
    const target = box('target', texture, [0, 0, 0, 0], { to: [2, 2, 1] });
    checker(texture, [0, 0, 4, 4]);
    texture.canvas.paint(5, 0, purple);
    texture.canvas.paint(11, 7, purple);
    const before = texture.canvas.data.slice();
    const args = { targets: [target.uuid], faces: ['north'], padding: 0, preserveExistingPixels: false,
        uvPolicy: { mode: 'inherit_author_style', reference: source.uuid, allowGrowth: false } };
    const noSpace = call('assign_uv_inherit_density', { ...args, region: { x: 4, y: 0, width: 2, height: 2 } });
    assert.equal(noSpace.code, 'UV_NO_SPACE');
    const applied = call('assign_uv_inherit_density', { ...args, previewOnly: false });
    assert.equal(applied.applied, true);
    assert.deepEqual(applied.textures[0].pixelDiff, { changedPixels: 4, outsideAllocatedRegions: 0, checkedPixels: 96 });
    const [left, top, right, bottom] = target.faces.north.uv;
    for (let y = 0; y < texture.height; y++) {
        for (let x = 0; x < texture.width; x++) {
            if (x >= left && x < right && y >= top && y < bottom) continue;
            const start = (y * texture.width + x) * 4;
            assert.deepEqual(texture.canvas.data.subarray(start, start + 4), before.subarray(start, start + 4));
        }
    }
    assert.deepEqual(another.faces.north.uv, [4, 0, 0, 4]);
    texture.layers = [{ visible: false }];
    const policy = args.uvPolicy;
    assert.equal(prepareFaceUvInheritance({ cube: target, face: 'north', uvPolicy: policy }).code, 'BITMAP_READ_ONLY');
    assert.equal(prepareFaceUvInheritance({ cube: target, face: 'north', uvPolicy: { ...policy, copyPixels: false } }).code,
        'LAYERED_ATLAS_OCCUPANCY_UNKNOWN');
    const shared = prepareFaceUvInheritance({ cube: target, face: 'north', uvPolicy: { ...policy, independent: false } });
    assert.equal(shared.ok, true);
    assert.equal(shared.bitmap, false);
    assert.equal(Undo.history.length, 1);
});

test('预览后新增绘画使原 UV 计划失效，保留新增像素和所有 UV', () => {
    const texture = atlas('edited');
    const source = box('source', texture, [0, 0, 2, 2]);
    const target = box('target', texture, [0, 0, 0, 0]);
    checker(texture, [0, 0, 4, 2]);
    const plan = prepareFaceUvInheritance({ cube: target, face: 'north', layout: 'independent', referenceCube: source });
    assert.equal(plan.ok, true);
    const [u, v] = plan.preview.faces[0].uv;
    texture.canvas.paint(u * 2, v, purple);
    const painted = texture.canvas.data.slice();
    assert.throws(() => plan.apply(), { code: 'UV_PLAN_CONFLICT' });
    assert.deepEqual(texture.canvas.data, painted);
    assert.deepEqual(target.faces.north.uv, [0, 0, 0, 0]);
    assert.equal(Undo.history.length, 0);
});

test('损坏的采样不提供密度，部分重合的区域不计为独立', () => {
    const texture = atlas('unreadable');
    texture.img = { complete: false };
    box('one', texture, [0, 0, 4, 4]);
    box('two', texture, [3, 0, 5, 3]);
    const other = atlas('other', 8, 8, 8);
    box('three', other, [0, 0, 2, 2]);
    const result = call('analyze_uv_style');
    assert.equal(result.assignments.overlappingRegions, 2);
    assert.equal(result.assignments.independentRatio, 1 / 3);
    assert.equal(result.samples.unknown, 2);
    assert.equal(result.samples.blank, 1);
    assert.deepEqual(result.profile.mainDensity, [null, null]);
    assert.equal(result.profile.confidence, 0);
    assert.equal(result.profile.physicalResolution, null);
    assert.deepEqual(result.textures.map(atlas => atlas.pixelSize), [[32, 16], [8, 8]]);
});

function recordingFixture(id, source, steps) {
    const dir = path.join(home, 'ysm-modeling', 'recordings', id);
    fs.mkdirSync(dir, { recursive: true });
    const manifest = { id, schemaVersion: 1, title: id, format: 'sample', stepCount: steps.length,
        initial: { counts: { cubes: 1, groups: 1 }, nodes: { original: source } } };
    for (const [file, value] of Object.entries({ 'manifest.json': manifest, 'steps.json': steps, 'annotations.json': [] })) {
        fs.writeFileSync(path.join(dir, file), JSON.stringify(value));
    }
}

function addTechnique(title, fields) {
    return call('knowledge_add', { title, category: 'clothing/skirt', ...fields });
}

function review(item, status = 'author_verified') {
    return call('knowledge_review', { id: item.id, status, reviewer: '录制作者', reason: '本示范已复核。', authorConfirmed: true });
}

test('从旧版曲折延展录制迁移半尺寸、局部转角和嵌套骨骼的世界顶点', () => {
    const origin = [100, 200, 300];
    const source = { type: 'cube', name: '原始衣边', from: origin, to: [108, 211, 301], origin, rotation: [0, 45, 0], parent: 'original-bone' };
    const made = { ...source, to: [104, 211, 301], rotation: [22.5, 45, 0] };
    const raw = { sourceCubeId: 'original', createdCubeId: 'created', extensionAxis: 0, length: 4, overlap: 0, directionSign: 1,
        relativeRotation: [22.5, 0, 0], anchor: { type: 'vertex', corner: [1, -1, -1] }, coordinateSpace: 'local', eulerOrder: 'ZYX' };
    recordingFixture('legacy-kink', source, [{ operation: 'kink_extrude', source: 'custom_event', parameters: raw,
        before: { nodes: {} }, after: { nodes: { created: made } } }]);
    const item = addTechnique('曲折衣边', { recordingId: 'legacy-kink' });
    review(item);
    const texture = atlas('record-target');
    checker(texture, [0, 0, 8, 6]);
    const outer = new Bone('outer', [3, 4, 1], [14, 32, -20]);
    const bone = new Bone('inner', [5, 7, 9], [24, 0, 27], outer);
    const cube = box('half-size', texture, [0, 0, 4, 6], { parent: bone, from: [5, 7, 9], to: [9, 12.5, 9.5],
        origin: [5, 8, 10], rotation: [8, -16, 23] });
    const before = geometryFor(cube, { pose: 'edit' }).vertices[1].toArray();
    const sourceBitmap = texture.source;
    const result = call('knowledge_adapt', { knowledgeId: item.id, targets: [cube.uuid], scaleMode: 'relative' });
    assert.equal(result.ok, true, JSON.stringify(result));
    assert.equal(result.applied, false);
    assert.equal(result.status, 'inferred');
    assert.equal(result.sourceStatus, 'author_verified');
    assert.equal(result.authorReviewed, false);
    const target = result.targets[0];
    assert.deepEqual(result.relativeParameters[0].ratios, { length: 0.5, overlap: 0, width: 1, thickness: 1 });
    assert.deepEqual(target.localScale, [0.5, 0.5, 0.5]);
    assert.equal(target.operation.length, 2);
    assert.equal(target.operation.width, 5.5);
    assert.deepEqual(target.operation.rotation, [22.5, 0, 0]);
    assert.deepEqual(target.operation.vertex, [1, -1, -1]);
    assert.deepEqual(target.shapes[0].anchors[0].coincidentSourceVertices, ['v1']);
    assert.equal(target.shapes[0].anchors[0].coincidentCreatedVertices.length, 1);
    assert.ok(before.every((value, axis) => Math.abs(value - target.shapes[0].anchors[0].worldPosition[axis]) < 1e-9));
    assert.equal(target.operation.uvPolicy.reference, cube.uuid);
    assert.equal(target.shapes[0].uv[0].pixelSize[0], 4);
    assert.equal(texture.source, sourceBitmap);
    assert.deepEqual(Box.all, [cube]);
    assert.equal(Undo.history.length, 0);
    assert.throws(() => call('knowledge_adapt', { knowledgeId: item.id, targets: [cube.uuid], projectId: 'other' }), { code: 'PROJECT_CHANGED' });
    assert.equal(call('knowledge_adapt', { knowledgeId: item.id, targets: [cube.uuid], previewOnly: false }).code, 'ADAPTATION_PREVIEW_ONLY');
});

test('缩放预览保留固定端，对不符轴向和比例的目标分别返回诊断', () => {
    const source = { type: 'cube', name: '来源', from: [0, 0, 0], to: [8, 11, 1], origin: [0, 0, 0], rotation: [0, 0, 0] };
    recordingFixture('resize-side', source, [{ operation: 'resize', before: { nodes: { original: source } },
        after: { nodes: { original: { ...source, to: [6, 11, 1] } } } }]);
    const item = addTechnique('缩短自由端', { recordingId: 'resize-side' });
    const target = new Box({ uuid: 'correct', name: 'correct', from: [4, 1, 5], to: [8, 6.5, 5.5] }).init();
    const sheet = new Box({ uuid: 'sheet', name: 'sheet', to: [4, 5.5, 0] }).init();
    const spike = new Box({ uuid: 'spike', name: 'spike', to: [4, 100, 0.5] }).init();
    const result = call('knowledge_adapt', { knowledgeId: item.id, targets: [target.uuid, sheet.uuid, spike.uuid], inheritUVDensity: false });
    assert.equal(result.ok, false);
    assert.equal(result.code, 'INCOMPATIBLE_ADAPTATION');
    const [good, wrongAxes, wrongRatio] = result.targets;
    assert.equal(good.operation.amount, -1);
    assert.deepEqual(good.operation.anchor, { type: 'side', side: 'from' });
    assert.deepEqual(good.shapes[0].anchors.map(anchor => anchor.vertex), ['v0', 'v2', 'v4', 'v6']);
    assert.deepEqual(good.shapes[0].to, [7, 6.5, 5.5]);
    assert.deepEqual(target.to, [8, 6.5, 5.5]);
    assert.equal(good.uv, undefined);
    assert.equal(wrongAxes.code, 'INCOMPATIBLE_TARGET_AXES');
    assert.equal(wrongRatio.code, 'INCOMPATIBLE_TARGET_PROPORTIONS');
    review(item, 'rejected');
    assert.equal(call('knowledge_adapt', { knowledgeId: item.id, targets: [target.uuid] }).code, 'KNOWLEDGE_REJECTED');
    assert.equal(Undo.history.length, 0);
});

test('跨三轴逐段适配曲折链并拒绝世界方向参数', () => {
    const sourceStructure = { localDimensions: [8, 4, 2] };
    const cube = new Box({ uuid: 'chain-target', name: 'chain-target', to: [4, 3, 1] }).init();
    const row = { type: 'create_bent_cube_chain', segments: [
        { axis: 'local_x', vertex: 'v1', length: 4, width: 3, thickness: 2, rotation: [0, 0, 30] },
        { axis: 'local_y', vertex: 'v2', length: 6, width: 4, thickness: 2, rotation: [0, 15, 0] },
    ] };
    const item = addTechnique('曲折链', { sourceStructure, operationSequence: [row] });
    const response = call('knowledge_adapt', { knowledgeId: item.id, targets: [cube.uuid], inheritUVDensity: false });
    assert.equal(response.ok, true, JSON.stringify(response));
    const { operation, shapes } = response.targets[0];
    assert.deepEqual(operation.segments.map(segment => segment.length), [2, 4.5]);
    assert.deepEqual(shapes[0].localDimensions, [2, 2.25, 1]);
    assert.deepEqual(shapes[1].localDimensions, [2, 4.5, 1]);
    assert.deepEqual(shapes[0].anchors[0].coincidentSourceVertices, ['v1']);
    assert.deepEqual(shapes[1].anchors[0].coincidentSourceVertices, ['v2']);
    const another = addTechnique('依赖世界朝向', { sourceStructure, operationSequence: [{ type: 'adaptive_vertex_extrude',
        axis: 'local_x', direction: [1, 1, 0] }] });
    const refused = call('knowledge_adapt', { knowledgeId: another.id, targets: [cube.uuid] });
    assert.equal(refused.code, 'WORLD_SPACE_DIRECTION');
    assert.equal(Undo.history.length, 0);
});

test('只读取对应当前修订且有作者确认的补形参数', () => {
    const gapFit = { relativeRotation: [0, 22.5, 0], thicknessScale: 0.6, insetScale: 0.1, trimFractions: [0.1, 0.2], pivotVertex: 'v1' };
    const item = addTechnique('补形参数试验', { dimensionChanges: { gapFit } });
    assert.equal(authorGapTechnique({ id: item.id }), null);
    const reviewed = review(item);
    assert.deepEqual(authorGapTechnique({ id: item.id, category: 'clothing' }), { id: item.id, revision: reviewed.revision,
        category: 'clothing/skirt', ...gapFit });
    assert.equal(authorGapTechnique({ id: item.id, category: 'hair' }), null);
    call('knowledge_update', { id: item.id, expectedRevision: reviewed.revision, dimensionChanges: { gapFit: { ...gapFit, insetScale: 0.2 } } });
    assert.equal(authorGapTechnique({ id: item.id }), null);
});
