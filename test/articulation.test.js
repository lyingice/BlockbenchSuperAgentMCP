import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import * as THREE from 'three';
import {z} from 'zod';
import {articulationTools} from '../src/articulation.js';
import {geometryFor} from '../src/geometry.js';
import {projectState} from '../src/transaction.js';

const [tool] = articulationTools(z);
const link = (parent, child) => ({parent, child, parentEdge: 'e9', childEdge: 'e8'});
const links = [link('b', 'c'), link('a', 'b'), link('a', 'd')];
const invoke = (patch = {}) => tool.execute(tool.parameters.parse({hinge: 'b', angle: 90, links, ...patch}));
const submit = () => invoke({previewOnly: false, projectId: Project.uuid, expectedRevision: projectState().revision});
class Group {}
class Cube {
    static all = [];
    constructor(name, x) {
        Object.assign(this, {name, uuid: `id-${name}`, parent: 'root', from: [x, 0, 0], to: [x + 1, 1, 1],
            origin: [x, 0.5, 0], rotation: [0, 0, 0], faces: {north: {uv: [1, 2, 3, 4], texture: 't', rotation: 90}},
            box_uv: true, uv_offset: [3, 4], mirror_uv: true, inflate: -0.001});
        Cube.all.push(this);
    }
}
class Save {
    constructor({elements}) {
        this.entries = elements.map(cube => [cube, structuredClone({from: cube.from, to: cube.to, origin: cube.origin,
            rotation: cube.rotation, faces: cube.faces})]);
    }
}
let a, b, c, d;
beforeEach(() => {
    Cube.all = [];
    Object.assign(globalThis, {THREE, Cube, Group, Format: {bone_rig: true, rotate_cubes: true, euler_order: 'ZYX'},
        Modes: {selected: {id: 'edit'}}, Project: {uuid: 'proj', model_3d: new THREE.Object3D()},
        Outliner: {elements: Cube.all}, Blockbench: {dispatchEvent() {}}, Undo: {
            history: [], index: 0,
            initEdit(aspects) { return this.current_save = new Save(aspects); },
            finishEdit(label) {
                const entry = {label, before: this.current_save};
                this.history.push(entry);
                delete this.current_save;
                return entry;
            },
            loadSave(save) { for (const [cube, spec] of save.entries) Object.assign(cube, spec); },
            cancelEdit() { delete this.current_save; },
        }});
    [a, b, c, d] = ['a', 'b', 'c', 'd'].map((name, i) => new Cube(name, i === 3 ? 1 : i));
});

test('default preview ignores anti-flicker inflate and leaves siblings, UVs and Undo untouched', () => {
    const original = JSON.stringify(Cube.all);
    const result = invoke();
    assert.equal(tool.name, 'rotate_linked_cubes');
    assert.equal(result.previewOnly, true);
    assert.deepEqual(result.moved.map(item => item.name), ['b', 'c']);
    assert.deepEqual(result.axis, {start: [1, 0, 0], end: [1, 0, 1], direction: [0, 0, 1]});
    assert.ok(result.seams.every(s => s.beforeError === 0 && s.afterError < 1e-12));
    assert.equal(JSON.stringify(Cube.all), original);
    assert.equal(Undo.history.length, 0);
});

test('commit rotates all downstream corners across parent spaces with one native Undo and no UV changes', () => {
    b.parent = Object.assign(new Group(), {origin: [1, 0, 0], rotation: [0, 0, 90], parent: 'root'});
    b.origin = [1, 0, 0];
    b.rotation = [0, 0, -90];
    c.parent = Object.assign(new Group(), {origin: [3, 2, 1], rotation: [0, 0, 0], parent: 'root', getTypeBehavior: () => false});
    for (const key of ['from', 'to', 'origin']) c[key] = c[key].map((v, i) => v - c.parent.origin[i]);
    const fixed = JSON.stringify([a, d]);
    const uv = () => JSON.stringify([b, c].map(v => [v.faces, v.box_uv, v.uv_offset, v.mirror_uv]));
    const initialUV = uv();
    const result = submit();
    assert.equal(result.previewOnly, false);
    assert.equal(Undo.history.length, 1);
    assert.deepEqual(Undo.history[0].before.entries.map(([cube]) => cube.name), ['b', 'c']);
    assert.equal(uv(), initialUV);
    assert.equal(JSON.stringify([a, d]), fixed);
    assert.ok(geometryFor(c, {includeInflate: false}).vertices[1].distanceTo(new THREE.Vector3(1, 2, 0)) < 1e-12);
});

test('rejects malformed trees, root pivots, disconnected seams, locked bones and stale writes', () => {
    for (const graph of [[link('a', 'a')], [link('a', 'b'), link('c', 'b')], [link('a', 'b'), link('c', 'd')],
        [link('a', 'b'), link('c', 'd'), link('d', 'c')]]) {
        assert.throws(() => invoke({links: graph}), {code: 'INVALID_LINK_TREE'});
    }
    assert.throws(() => invoke({hinge: 'a'}), {code: 'INVALID_HINGE'});
    assert.throws(() => invoke({previewOnly: false}), {code: 'PROJECT_GUARD_REQUIRED'});
    assert.throws(() => invoke({expectedRevision: 0}), {code: 'REVISION_CONFLICT'});
    c.locked = true;
    assert.throws(submit, {code: 'TARGET_LOCKED'});
    c.locked = false;
    c.parent = Object.assign(new Group(), {locked: true, parent: 'root'});
    assert.throws(submit, {code: 'TARGET_LOCKED'});
    c.parent = 'root';
    d.from[0] += 0.01;
    assert.throws(submit, {code: 'SEAM_MISMATCH'});
    assert.equal(Undo.history.length, 0);
});

test('reversed endpoints are valid but collapsed edges are not', () => {
    c.from[2] = 1;
    c.to[2] = 0;
    assert.equal(invoke().seams[0].beforeError, 0);
    c.to[2] = 1;
    assert.throws(submit, {code: 'DEGENERATE_EDGE'});
});

test('nonuniform parent scaling cannot silently shear the downstream subtree', () => {
    c.parent = Object.assign(new Group(), {origin: [2, 0, 0], rotation: [0, 0, 0], scale: [2, 1, 1], parent: 'root'});
    assert.throws(submit, {code: 'GEOMETRY_MISMATCH'});
    assert.equal(Undo.history.length, 0);
});

test('native mesh transforms follow an oblique world hinge under a rotated rig', () => {
    const parent = Object.assign(new Group(), {origin: [1, 2, 3], rotation: [25, 35, 15], parent: 'root', mesh: new THREE.Object3D()});
    Project.model_3d.add(parent.mesh);
    parent.mesh.position.fromArray(parent.origin);
    parent.mesh.rotation.set(...parent.rotation.map(THREE.MathUtils.degToRad), Format.euler_order);
    for (const cube of Cube.all) {
        cube.parent = parent;
        cube.mesh = new THREE.Object3D();
        parent.mesh.add(cube.mesh);
        cube.preview_controller = {updateTransform(node) {
            node.mesh.position.fromArray(node.origin).sub(parent.mesh.position);
            node.mesh.rotation.set(...node.rotation.map(THREE.MathUtils.degToRad), Format.euler_order);
        }};
        cube.preview_controller.updateTransform(cube);
    }
    const result = submit();
    assert.ok(result.axis.direction.every(v => Math.abs(v) > 0.001));
    assert.ok(result.moved.every(item => item.vertexError < 1e-12));
    assert.ok(result.seams.every(item => item.afterError < 1e-12));
});

test('post-commit UV mutation triggers transaction rollback for the entire subtree', () => {
    c.preview_controller = {updateGeometry(cube) { cube.faces.north.uv[2] = 9; }};
    const original = JSON.stringify(Cube.all);
    assert.throws(submit, {code: 'UV_CHANGED'});
    assert.equal(JSON.stringify(Cube.all), original);
    assert.equal(Undo.history.length, 0);
    assert.equal(Undo.current_save, undefined);
});
