import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { z } from 'zod';
import { corners, edgeVertices, geometryFor, geometryForSpec, geometryTools, resolveCubes } from '../src/geometry.js';

class Bone {
    static all = [];
    static multi_selected = [];
    constructor(origin, rotation, parent = null) {
        this.origin = origin;
        this.rotation = rotation;
        this.parent = parent;
        this.children = [];
        this.mesh = new THREE.Object3D();
        this.mesh.rotation.order = 'ZYX';
    }
}

class Box {
    static all = [];
    static selected = [];
    constructor(properties) {
        Object.assign(this, properties);
        this.faces = Object.fromEntries(['north', 'east', 'south', 'west', 'up', 'down'].map(id => [id, { uv: [0, 0, 1, 1] }]));
    }
}

function initGlobals() {
    Object.assign(globalThis, { THREE, Cube: Box, Group: Bone, Format: { bone_rig: true, rotate_cubes: true, euler_order: 'ZYX' },
        Project: { model_3d: new THREE.Group() }, Modes: { animate: false } });
    Box.all = [];
    Box.selected = [];
    Bone.all = [];
    Bone.multi_selected = [];
}

function closeTo(actual, expected, tolerance = 1e-8) {
    assert.ok(actual.distanceTo(new THREE.Vector3(...expected)) < tolerance, `${actual.toArray()} 与 ${expected} 不一致`);
}

function defineBox(properties = {}) {
    return new Box({ uuid: 'cube-1', name: 'Test', from: [-1, -2, -3], to: [1, 2, 3], origin: [0, 0, 0], rotation: [0, 0, 0], ...properties });
}

function nativeNode(node, mesh, root = Project.model_3d) {
    const parent = node.parent;
    mesh.position.fromArray(node.origin);
    if (parent) mesh.position.sub(new THREE.Vector3(...parent.origin));
    mesh.rotation.set(...node.rotation.map(THREE.MathUtils.degToRad), 'ZYX');
    (parent?.mesh || root).add(mesh);
    return mesh;
}

test('嵌套骨骼下的原生网格矩阵与静态折算一致', () => {
    initGlobals();
    Project.model_3d.position.set(-3, 2, 5);
    const torso = new Bone([2, 4, 6], [35, -20, 15]);
    const hip = new Bone([4, 6, 10], [-12, -55, 27], torso);
    nativeNode(torso, torso.mesh);
    nativeNode(hip, hip.mesh);
    const cube = defineBox({ origin: [1, 3, 2], rotation: [-20, 45, 55], parent: hip, inflate: 0.125 });
    cube.mesh = nativeNode(cube, new THREE.Mesh(new THREE.BoxGeometry(2.25, 4.25, 6.25)));
    cube.mesh.geometry.translate(...cube.origin.map(x => -x));
    const viewport = geometryFor(cube, { readViewport: true });
    const rest = geometryForSpec(cube, hip, { pose: 'edit' });
    assert.deepEqual(viewport.matrix.elements, cube.mesh.matrixWorld.elements);
    for (const [index, vertex] of rest.vertices.entries()) {
        closeTo(vertex, viewport.vertices[index].toArray());
        closeTo(viewport.renderVertices[index], vertex.toArray());
    }
    const animated = new THREE.Vector3(1, 0, 0);
    torso.mesh.position.add(animated);
    Modes.animate = true;
    closeTo(geometryFor(cube).worldPivot, viewport.worldPivot.clone().add(animated).toArray());
    closeTo(geometryFor(cube, { pose: 'edit' }).worldPivot, viewport.worldPivot.toArray());
});

test('展示槽缩放和平移只影响视口姿态与其空间筛选', () => {
    initGlobals();
    Format.centered_grid = false;
    const presentation = new THREE.Group();
    presentation.position.set(30, 20, 10);
    presentation.scale.setScalar(2);
    presentation.add(Project.model_3d);
    Project.model_3d.position.set(-8, -8, -8);
    Modes.display = true;
    const bone = new Bone([0, 3, 0], [0, 0, 0]);
    nativeNode(bone, bone.mesh);
    const cube = defineBox({ origin: [0, 3, 0], parent: bone });
    cube.mesh = nativeNode(cube, new THREE.Mesh(new THREE.BoxGeometry(2, 4, 6)));
    Box.all.push(cube);
    closeTo(geometryFor(cube, { pose: 'viewport' }).dimensions, [4, 8, 12]);
    closeTo(geometryFor(cube, { pose: 'edit' }).dimensions, [2, 4, 6]);
    closeTo(geometryFor(cube, { pose: 'edit' }).worldPivot, [-8, 3, -8]);
    const [tool] = geometryTools(z);
    const scope = { all: true, bounds: { min: [-10, -5, -12], max: [-6, 6, -4] } };
    assert.equal(tool.execute({ ...scope, pose: 'edit' }).total, 1);
    assert.equal(tool.execute({ ...scope, pose: 'viewport' }).total, 0);
});

test('负向尺寸、反向拉伸、Inflate 与零厚度保留稳定角点', () => {
    initGlobals();
    const cube = defineBox({ from: [5, 0, 2], to: [1, 0, -2], stretch: [-1, 1, 2], inflate: 0 });
    const geometry = geometryFor(cube);
    assert.equal(geometry.rank, 2);
    assert.equal(geometry.edges.length, 12);
    assert.equal(geometry.faces.length, 6);
    assert.deepEqual(geometry.signedSize.toArray(), [-4, 0, -4]);
    assert.deepEqual(corners[4], [-1, -1, 1]);
    assert.deepEqual(edgeVertices[8], [0, 4]);
    closeTo(geometry.vertices[0], [1, 0, 4]);
    closeTo(geometry.vertices[7], [5, 0, -4]);
    closeTo(geometry.faces.find(face => face.id === 'south').normal, [0, 0, -1]);
    cube.inflate = 0.1;
    assert.equal(geometryFor(cube).rank, 3);
    closeTo(geometryFor(cube).dimensions, [3.8, 0.2, 7.6]);
    closeTo(geometryFor(cube, { includeInflate: false }).dimensions, [4, 0, 8]);
});

test('真实视口的极薄化偏移与模型尺寸分别返回', () => {
    initGlobals();
    const cube = defineBox({ from: [-1, -2, 0], to: [1, 2, 0] });
    cube.mesh = nativeNode(cube, new THREE.Mesh(new THREE.BoxGeometry(2, 4, 0.001)));
    cube.mesh.geometry.translate(0, 0, 0.0005);
    Box.all.push(cube);
    const [tool] = geometryTools(z);
    const args = tool.parameters.parse({ ids: [cube.uuid], includeFaces: true, includeNormals: true });
    const [{ vertices, classification, faces }] = tool.execute(args).cubes;
    assert.equal(classification, 'plane');
    assert.deepEqual(vertices[4].world, [-1, -2, 0]);
    assert.deepEqual(vertices[4].viewport, [-1, -2, 0.001]);
    assert.deepEqual(faces.find(face => face.id === 'south').normal, [0, 0, 1]);
});

test('骨骼选择与精确 UUID 支持重名，边界查询可分页', () => {
    initGlobals();
    const group = new Bone([0, 0, 0], [0, 0, 0]);
    Object.assign(group, { uuid: 'bone', name: 'Bone' });
    const first = defineBox({ parent: group });
    const second = defineBox({ uuid: 'cube-2', parent: group, from: [10, 0, 0], to: [11, 1, 1] });
    group.children.push(first, second);
    Box.all.push(first, second);
    Bone.all.push(group);
    Bone.multi_selected.push(group);
    assert.deepEqual(resolveCubes(), [first, second]);
    assert.deepEqual(resolveCubes(['cube-1']), [first]);
    assert.throws(() => resolveCubes(['Test']), { code: 'AMBIGUOUS_TARGET' });
    const [tool] = geometryTools(z);
    const firstPage = tool.execute(tool.parameters.parse({ ids: ['bone'], limit: 1, includeVertices: false }));
    assert.equal(firstPage.total, 2);
    assert.equal(firstPage.nextOffset, 1);
    assert.equal(firstPage.cubes[0].vertices, undefined);
    const clipped = tool.execute({ ids: ['bone'], bounds: { min: [9, 0, 0], max: [12, 1, 1] } });
    assert.deepEqual(clipped.cubes.map(cube => cube.id), ['cube-2']);
});
