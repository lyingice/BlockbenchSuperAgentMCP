import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import * as THREE from 'three';
import {z} from 'zod';
import {batchTools} from '../src/batch.js';
import {geometryFor, resolveCube, resolveNode} from '../src/geometry.js';
import {modelingPreparers, modelingTools} from '../src/modeling.js';

const faces = ['north', 'east', 'south', 'west', 'up', 'down'];
let nextId;

class Node {
    constructor(spec) {
        this.uuid = `node-${++nextId}`;
        this.parent = 'root';
        this.origin = [0, 0, 0];
        this.rotation = [0, 0, 0];
        Object.assign(this, structuredClone(spec));
    }
    addTo(parent) {
        this.parent = parent;
        parent.children?.push(this);
        return this;
    }
    init() {
        this.mesh = new THREE.Object3D();
        const parent = this.parent instanceof Group ? this.parent : null;
        this.mesh.position.fromArray(this.origin);
        if (parent) this.mesh.position.sub(new THREE.Vector3().fromArray(parent.origin));
        this.mesh.rotation.set(...this.rotation.map(THREE.MathUtils.degToRad), Format.euler_order);
        if (this.scale) this.mesh.scale.fromArray(this.scale);
        (parent?.mesh ?? Project.model_3d).add(this.mesh);
        this.constructor.all.push(this);
        return this;
    }
}

class Group extends Node {
    static all = [];
    static multi_selected = [];
    children = [];
}

class Cube extends Node {
    static all = [];
    static selected = [];
    flips = 0;
    constructor(spec) {
        super({name: 'cube', from: [0, 0, 0], to: [2, 4, 3], ...spec});
        this.faces = Object.fromEntries(faces.map(key => [key, {
            uv: [1, 1, 5, 9], rotation: 0, texture: false, ...spec.faces?.[key],
            getTexture() { return Texture.all.find(texture => texture.uuid === this.texture); },
            getUndoCopy() { return {uv: this.uv.slice(), rotation: this.rotation, texture: this.texture}; },
        }]));
    }
    size() {
        return this.to.map((value, axis) => value - this.from[axis]);
    }
    flip(axis, center) {
        this.flips++;
        [this.from[axis], this.to[axis]] = [2 * center - this.to[axis], 2 * center - this.from[axis]];
        this.origin[axis] = 2 * center - this.origin[axis];
        this.rotation = this.rotation.map((value, index) => index === axis ? value : -value);
        this.mesh.position.fromArray(this.origin);
        if (this.parent instanceof Group) this.mesh.position.sub(new THREE.Vector3().fromArray(this.parent.origin));
        this.mesh.rotation.set(...this.rotation.map(THREE.MathUtils.degToRad), Format.euler_order);
        const [a, b] = [['east', 'west'], ['up', 'down'], ['south', 'north']][axis];
        [this.faces[a], this.faces[b]] = [this.faces[b], this.faces[a]];
    }
}

class Save {
    constructor(aspects) {
        this.cubes = Cube.all.slice();
        this.groups = Group.all.slice();
        this.copies = aspects.elements.map(cube => ({cube, from: cube.from.slice(), to: cube.to.slice()}));
    }
}

const tools = modelingTools(z);
const invoke = (name, args) => tools.find(tool => tool.name === name).execute(args);
const addCube = (spec, parent = 'root') => new Cube(spec).addTo(parent).init();
const addGroup = (spec, parent = 'root') => new Group(spec).addTo(parent).init();

beforeEach(() => {
    nextId = 0;
    Cube.all = [];
    Cube.selected = [];
    Group.all = [];
    Group.multi_selected = [];
    Object.assign(globalThis, {
        THREE, Cube, Group, Texture: {all: []}, Outliner: {get elements() { return Cube.all; }},
        Project: {uuid: 'sandbox', model_3d: new THREE.Group(), texture_width: 128, texture_height: 128, saved: true},
        Modes: {selected: {id: 'edit'}, animate: false}, Blockbench: {dispatchEvent() {}},
        Format: {euler_order: 'ZYX', rotate_cubes: true, bone_rig: true, optional_box_uv: true},
        Undo: {
            history: [], index: 0,
            initEdit(aspects) { return this.current_save = new Save(aspects); },
            finishEdit(label, aspects) {
                const entry = {label, aspects};
                this.history.push(entry);
                this.index++;
                delete this.current_save;
                return entry;
            },
            loadSave(save) {
                for (const node of [...Cube.all, ...Group.all]) {
                    if (save.cubes.includes(node) || save.groups.includes(node)) continue;
                    node.mesh.removeFromParent();
                    if (node.parent.children) node.parent.children = node.parent.children.filter(child => child !== node);
                }
                Cube.all = save.cubes;
                Group.all = save.groups;
                for (const {cube, from, to} of save.copies) Object.assign(cube, {from, to});
            },
            cancelEdit() { delete this.current_save; },
        },
    });
});

function closeVector(actual, expected) {
    assert.ok(actual.distanceTo(expected) < 1e-8, `${actual.toArray()} 与 ${expected.toArray()} 不一致`);
}

function rotatedSource(spec = {}) {
    Project.model_3d.position.set(1, 3, -2);
    const arm = addGroup({name: 'Arm', origin: [3, 7, 1], rotation: [15, -30, 12]});
    const forearm = addGroup({name: 'ForeArm', origin: [4, 8, -2], rotation: [-40, 13, 22]}, arm);
    return addCube({name: 'Sleeve', from: [2, 6, -3], to: [4, 10, 0], origin: [3, 4, -2], rotation: [11, -37, 26], ...spec}, forearm);
}

test('单侧缩放保持嵌套旋转方块的真实锚点和原枢轴，UV 随远端变化', () => {
    const cube = rotatedSource({stretch: [1.5, 1, 0.8], inflate: 0.04});
    cube.faces.south.rotation = 90;
    const previous = geometryFor(cube);
    const result = invoke('resize_from_anchor', {id: cube.uuid, anchor: {type: 'vertex', corner: [-1, -1, -1]},
        axis: 'local_x', amount: -0.25, preserveUVScale: true});
    const next = geometryFor(cube);
    assert.equal(result.updated[0].uuid, cube.uuid);
    closeVector(next.worldPivot, previous.worldPivot);
    for (const index of [0, 2, 4, 6]) closeVector(next.vertices[index], previous.vertices[index]);
    assert.ok(next.vertices[1].distanceTo(previous.vertices[1]) > 0.1);
    assert.equal(cube.faces.south.uv[3], 9);
    assert.ok(cube.faces.south.uv[1] > 1);
    assert.equal(Undo.history.length, 1);
    assert.throws(() => invoke('resize_from_anchor', {id: cube.uuid, axis: 'x', amount: -3}), {code: 'INVALID_SIZE'});
});

test('可切换的盒式 UV 缩放后保留局部像素密度和固定边采样', () => {
    const cube = addCube({box_uv: true});
    const result = invoke('resize_from_anchor', {id: cube.uuid, anchor: {type: 'side', side: 'to'},
        axis: 'local_x', amount: -0.5, preserveUVScale: true});
    assert.equal(result.uvLayout, 'per_face');
    assert.equal(cube.box_uv, false);
    assert.deepEqual(cube.faces.south.uv, [2, 1, 5, 9]);
    assert.deepEqual(cube.faces.east.uv, [1, 1, 5, 9]);
    assert.equal(Undo.history[0].aspects.uv_mode, true);
});

test('旋转后的指定世界角点精确相接', () => {
    const cube = rotatedSource();
    const before = geometryFor(cube);
    const result = invoke('adaptive_vertex_extrude', {source: cube.uuid, vertex: 'v5', axis: 'y', length: 3,
        width: 1.4, thickness: 0.7, rotation: [26, 12, -37], taper: 0.5, lockVertex: true});
    const {joint, uuid} = result.created[0];
    const after = geometryFor(resolveCube(uuid));
    assert.deepEqual(joint.sourceVertices, [5]);
    closeVector(after.vertices[joint.createdVertices[0]], before.vertices[5]);
    closeVector(after.worldPivot, before.vertices[5]);
    closeVector(after.dimensions, new THREE.Vector3(0.7, 3, 0.35));
    assert.equal(resolveCube(uuid).parent, cube.parent);
    const linear = invoke('adaptive_vertex_extrude', {source: cube.uuid, vertex: 7, direction: '+y'});
    const {joint: linearJoint} = linear.created[0];
    closeVector(geometryFor(resolveCube(linear.created[0].uuid)).vertices[linearJoint.createdVertices[0]], before.vertices[7]);
    assert.throws(() => invoke('adaptive_vertex_extrude', {source: cube.uuid, length: 2, overlap: 0.25, lockVertex: true}),
        {code: 'INCOMPATIBLE_ANCHOR'});
});

test('连续曲折方块链逐段继承局部轴，支持以端面边为枢轴及限制重叠', () => {
    const cube = rotatedSource();
    const result = invoke('create_bent_cube_chain', {source: cube.uuid, segments: [
        {axis: 'y', length: 1, rotation: [30, 0, 0], color: 3, pivotEdge: 'e1'},
        {length: 0.7, rotation: [0, 15, 0], overlap: 0.3, maxOverlap: 0.12},
        {length: 1.2, rotation: [9, 10, 11], width: 0.7},
    ]});
    assert.equal(Undo.history.length, 1);
    assert.equal(result.created.length, 3);
    assert.deepEqual(result.created.map(cube => cube.axis), ['local_y', 'local_y', 'local_y']);
    assert.deepEqual(result.created[0].joint.sourceVertices, [2, 3]);
    assert.ok(result.created[0].joint.vertexError < 1e-9);
    assert.equal(resolveCube(result.created[0].uuid).color, 3);
    assert.equal(result.created[1].joint.overlap, 0.12);
    assert.ok(result.created[2].joint.vertexError < 1e-9);
});

test('包边按世界边连接，多层生成独立方块与跨面转角补块', () => {
    const cube = rotatedSource();
    const result = invoke('create_edge_trim', {source: cube.uuid,
        edges: [{cube: cube.uuid, edge: 'e0', face: 'down'}, {cube: cube.uuid, edge: 'e5', face: 'east'}],
        layers: [{offset: 0.3}, {offset: 0.6, width: 0.4}], thickness: 0.14});
    assert.equal(result.created.length, 6);
    assert.equal(result.created.filter(cube => cube.edge === null).length, 2);
    const edge = geometryFor(cube).edges[0];
    const view = geometryFor(cube);
    const point = view.vertices[edge.vertices[0]].clone().lerp(view.vertices[edge.vertices[1]], 0.5)
        .addScaledVector(view.faces.find(face => face.id === 'down').normal, 0.3);
    closeVector(geometryFor(resolveCube(result.created[0].uuid)).worldPivot, point);
    assert.equal(Undo.history.length, 1);
});

test('层叠逐块修改尺寸和材质，在各自的父骨骼下分组', () => {
    const one = rotatedSource();
    const two = addCube({name: 'Hem', rotation: [0, 45, 0]});
    const result = invoke('create_layered_cubes', {targets: [one.uuid, two.uuid], groupName: 'Cover', normal: 'east', offset: 0.3,
        adjustments: [{id: one.uuid, axis: 'y', length: 3, color: 6}]});
    assert.equal(result.groups.length, 2);
    assert.equal(resolveNode(result.groups[0].uuid).parent, one.parent);
    assert.equal(resolveNode(result.groups[1].uuid).parent, 'root');
    const changed = resolveCube(result.created[0].uuid);
    closeVector(new THREE.Vector3(...changed.size()), new THREE.Vector3(2, 3, 3));
    assert.equal(changed.color, 6);
    assert.deepEqual(changed.rotation, one.rotation);
    const original = geometryFor(one);
    closeVector(geometryFor(changed).worldPivot, original.worldPivot.clone().addScaledVector(original.faces.find(face => face.id === 'east').normal, 0.3));
});

test('镜像袖子时分别匹配左右上臂和前臂，验证全部实际世界顶点并使用原生翻转', () => {
    const left = addGroup({name: 'Leftarm', origin: [-3, 4, 0], rotation: [5, -10, 15]});
    const leftFore = addGroup({name: 'LeftForeArm', origin: [-3, 2, 0], rotation: [0, 20, 5]}, left);
    const right = addGroup({name: 'Rightarm', origin: [3, 4, 0], rotation: [-5, 10, 20]});
    const rightFore = addGroup({name: 'RightForeArm', origin: [3, 2, 0], rotation: [2, -15, 7]}, right);
    const top = addCube({name: 'RightSleeveTop'}, right);
    const puff = addCube({name: 'RightSleevePuff', origin: [2, 1, 0], rotation: [20, 0, -10]}, rightFore);
    const result = invoke('mirror_component', {targets: [top.uuid, puff.uuid], center: 0.5});
    assert.deepEqual(result.created.map(cube => cube.parent), [left.uuid, leftFore.uuid]);
    assert.deepEqual(result.created.map(cube => cube.name), ['LeftSleeveTop', 'LeftSleevePuff']);
    for (const [index, cube] of [top, puff].entries()) {
        const copy = resolveCube(result.created[index].uuid);
        assert.equal(copy.flips, 1);
        geometryFor(copy).vertices.forEach((point, i) => {
            const expected = geometryFor(cube).vertices[i ^ 1].clone();
            expected.x = 1 - expected.x;
            closeVector(point, expected);
        });
    }
});

test('镜像整棵骨骼树保留分支结构，并支持显式父级和区域', () => {
    const cube = rotatedSource();
    const source = cube.parent.parent;
    const target = addGroup({name: 'Target', origin: [-1, 1, 2], rotation: [15, 5, 2]});
    const result = invoke('mirror_component', {targets: [source.uuid], axis: 'z', plane: 1, parent: target.uuid});
    const [outer, inner] = result.groups.map(group => resolveNode(group.uuid));
    assert.equal(outer.parent, target);
    assert.equal(inner.parent, outer);
    assert.equal(resolveCube(result.created[0].uuid).parent, inner);
    assert.ok(result.maxError < 1e-8);
    const bounds = geometryFor(cube).bounds;
    const regional = invoke('mirror_component', {bounds: {min: bounds.min.toArray(), max: bounds.max.toArray()}, parent: 'root'});
    assert.ok(regional.created.some(copy => copy.source === cube.uuid));
});

test('镜像在 Blockbench 六种欧拉顺序下保留接近万向节锁的世界顶点', () => {
    for (const order of ['XYZ', 'XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX']) {
        Format.euler_order = order;
        const rotation = [25, 31, -53];
        rotation['XYZ'.indexOf(order[1])] = 89.99;
        const cube = addCube({rotation});
        const result = invoke('mirror_component', {source: cube.uuid, parent: 'root'});
        assert.ok(result.maxError < 1e-8, order);
    }
});

test('显式物理像素密度由独立 UV 图集分配器应用于每段', () => {
    const atlas = {width: 128, height: 128, data: new Uint8ClampedArray(128 * 128 * 4)};
    const canvas = {width: atlas.width, height: atlas.height, getContext: () => ({getImageData: () => atlas})};
    const texture = {uuid: 'atlas', name: 'Atlas', width: 128, height: 128, canvas,
        getUVWidth: () => 128, getUVHeight: () => 128};
    Texture.all.push(texture);
    const cube = addCube({faces: Object.fromEntries(faces.map(key => [key, {uv: [0, 0, 4, 8], texture: texture.uuid}]))});
    const result = invoke('create_bent_cube_chain', {source: cube.uuid, segmentDefaults: {copyPixels: false}, segments: [
        {axis: 'y', length: 4, uvDensity: [3, 2]}, {length: 2, uvDensity: 4},
    ]});
    assert.equal(result.uv.faces, 12);
    const [first, second] = result.created.map(item => resolveCube(item.uuid));
    const size = ({uv}) => [Math.abs(uv[2] - uv[0]), Math.abs(uv[3] - uv[1])];
    assert.deepEqual(size(first.faces.south), [6, 8]);
    assert.deepEqual(size(second.faces.south), [8, 8]);
    assert.notDeepEqual(first.faces.south.uv, second.faces.south.uv);
});

test('批处理按 UUID 引用生成块，保留单次撤销并在后续失败时回滚', () => {
    const cube = addCube({name: 'Source'});
    const [batch] = batchTools(z, tools, modelingPreparers);
    const create = {type: 'adaptive_vertex_extrude', key: 'added', args: {source: cube.uuid, axis: 'y', length: 3}};
    const resize = amount => ({type: 'resize_from_anchor', args: {id: {ref: 'added', path: 'created.0.uuid'}, axis: 'y', amount}});
    const result = batch.execute({projectId: 'sandbox', operations: [create, resize(-0.5)]});
    assert.equal(Cube.all.length, 2);
    assert.equal(Undo.history.length, 1);
    const updated = result.operations[1].result.updated[0];
    assert.equal(updated.uuid, result.operations[0].result.created[0].uuid);
    assert.equal(updated.to[1] - updated.from[1], 2.5);
    assert.throws(() => batch.execute({operations: [create, resize(-4)]}), {code: 'INVALID_SIZE'});
    assert.equal(Cube.all.length, 2);
    assert.equal(Undo.history.length, 1);
    assert.throws(() => invoke('adaptive_vertex_extrude', {source: cube.uuid, projectId: 'other'}), {code: 'PROJECT_CHANGED'});
});

test('批量内置步骤保留各自的工程守卫，拒绝非有限坐标及格式超限', () => {
    const [batch] = batchTools(z, tools, modelingPreparers);
    const spec = {name: 'Bounded', from: [0, 0, 0], to: [1, 1, 1]};
    const run = (op) => batch.execute({operations: [op]});
    assert.throws(() => run({type: 'create_cube', projectId: 'other', ...spec}), {code: 'PROJECT_CHANGED'});
    assert.throws(() => run({type: 'create_cube', args: {...spec, expectedRevision: 0}}), {code: 'REVISION_CONFLICT'});
    assert.throws(() => run({type: 'create_cube', ...spec, to: JSON.parse('[1e309,1,1]')}), {code: 'INVALID_OPERATION_PARAMETERS'});
    Format.cube_size_limiter = {test: (_, {to}) => to[0] > 1};
    assert.throws(() => run({type: 'create_cube', ...spec, to: [2, 1, 1]}), {code: 'CUBE_SIZE_LIMIT'});
    assert.equal(Cube.all.length, 0);
    assert.equal(Undo.history.length, 0);
});
