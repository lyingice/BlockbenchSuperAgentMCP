import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import * as THREE from 'three';
import {z} from 'zod';
import {formTools} from '../src/forms.js';
import {projectState} from '../src/transaction.js';

class Group {
    static all = [];
    constructor(uuid, parent = 'root') {
        Object.assign(this, {uuid, parent});
        Group.all.push(this);
    }
}
class Cube {
    static all = [];
    static next = 0;
    constructor(spec) {
        Object.assign(this, {uuid: `id-${++Cube.next}`, rotation: [0, 0, 0], parent: 'root'}, spec);
    }
    addTo(parent) { this.parent = parent; }
    init() { Cube.all.push(this); }
}
class Save {
    constructor() { this.before = Cube.all.slice(); }
}
const tools = Object.fromEntries(formTools(z).map(tool => [tool.name, tool.execute]));
const {create_hollow_shell: shell, create_cube_array: array, create_grid_relief: relief} = tools;
const box = {from: [-1, 2, 0], to: [7, 8, 4], thickness: 1};
let commit, events;
beforeEach(() => {
    Cube.all = [];
    Group.all = [];
    events = [];
    Object.assign(globalThis, {Cube, Group, THREE, Format: {}, Project: {uuid: 'project'}, Modes: {selected: {id: 'edit'}},
        Outliner: {elements: Cube.all}, Blockbench: {dispatchEvent: event => events.push(event)},
        Undo: {history: [], index: 0, starts: 0,
            initEdit() { this.starts++; return new Save(); },
            finishEdit(label, aspects) { this.history.push(aspects); return {label}; },
            loadSave(save) { Cube.all.splice(0, Cube.all.length, ...save.before); }, cancelEdit() {},
        }});
    const {projectId, revision} = projectState();
    commit = {projectId, expectedRevision: revision, previewOnly: false};
});

function source() {
    const cube = new Cube({name: 'seed', from: [1, 0, -1], to: [3, 2, 1], origin: [1, 0, 0],
        faces: {north: {texture: 'tex', uv: [3, 2, 1, 0], rotation: 90}, east: {texture: null, uv: [0, 0, 0, 0]}},
        box_uv: false, uv_offset: [2, 4], mirror_uv: true, inflate: 0.1});
    cube.init();
    return cube;
}

test('all shell openings remove only the corresponding walls and preserve disjoint volume', () => {
    const faces = ['west', 'east', 'down', 'up', 'north', 'south'];
    for (let mask = 0; mask < 63; mask++) {
        const openFaces = faces.filter((_, i) => mask & (1 << i));
        const {cubes, previewOnly, count} = shell({...box, openFaces});
        assert.equal(previewOnly, true);
        assert.equal(count, 6 - openFaces.length);
        const inner = [8, 6, 4];
        faces.forEach((face, i) => { if (!openFaces.includes(face)) inner[Math.floor(i / 2)]--; });
        let volume = 0;
        for (const [i, cube] of cubes.entries()) {
            volume += cube.to.reduce((n, value, j) => n * (value - cube.from[j]), 1);
            for (const other of cubes.slice(i + 1)) {
                assert.ok(cube.to.some((v, j) => v <= other.from[j] || cube.from[j] >= other.to[j]));
            }
        }
        assert.equal(volume, 8 * 6 * 4 - inner.reduce((a, b) => a * b));
    }
    assert.throws(() => shell({...box, thickness: 2}), {code: 'INVALID_SIZE'});
    assert.throws(() => shell({...box, openFaces: faces}), {code: 'INVALID_COUNT'});
    assert.equal(Undo.starts, 0);
    assert.equal(Cube.all.length, 0);
});

test('linear array translates pivot and UV copies without changing original or tracking bitmaps', () => {
    const seed = source();
    seed.parent = new Group('bone');
    const result = array({...commit, source: seed.uuid, mode: 'linear', count: 3, step: [2, -1, 0]});
    assert.equal(result.count, 2);
    assert.equal(result.applied, true);
    assert.equal(result.texturePolicy, 'shared_source_uv');
    assert.deepEqual(Cube.all[2].from, [5, -2, -1]);
    assert.deepEqual(Cube.all[2].origin, [5, -2, 0]);
    assert.equal(Cube.all[2].parent, seed.parent);
    assert.deepEqual(Cube.all[1].faces, seed.faces);
    assert.notEqual(Cube.all[1].faces.north.uv, seed.faces.north.uv);
    assert.deepEqual(seed.origin, [1, 0, 0]);
    assert.equal(Undo.starts, 1);
    assert.equal(Undo.history.length, 1);
    assert.deepEqual(Undo.history[0].elements, Cube.all.slice(1));
    assert.equal(Undo.history[0].textures, undefined);
    assert.deepEqual(events, ['ysm_model_operation']);
});

test('radial array uses actual rotated center and excludes the original', () => {
    const seed = source();
    seed.rotation = [0, 0, 90];
    const args = {source: seed.name, mode: 'radial', count: 4, center: [0, 0, 0], axis: 'z'};
    const result = array(args);
    assert.equal(result.count, 3);
    assert.deepEqual(result.cubes[0].rotation, seed.rotation);
    assert.ok(new THREE.Vector3(...result.cubes[0].origin).distanceTo(new THREE.Vector3(0, -1, 0)) < 1e-8);
    assert.throws(() => array({...args, center: [0, 1, 0]}), {code: 'INVALID_RADIUS'});
    assert.throws(() => array({...args, mode: 'linear', step: [0, 0, 0]}), {code: 'INVALID_STEP'});
    assert.equal(Cube.all.length, 1);
    assert.equal(Undo.starts, 0);
});

test('relief merges runs in two dimensions without filling holes or painting textures', () => {
    const parent = new Group('bone');
    const args = {grid: [[1, 1, 0, 2], [1, 1, 0, 2], [0, 1, 0, 2]], parent: parent.uuid, origin: [-1, 2, 3], cellSize: 2, depth: 0.5};
    const result = relief(args);
    assert.equal(result.texturePolicy, 'graybox_no_texture_write');
    assert.deepEqual(result.cubes.map(c => [c.from, c.to, c.color]), [
        [[-1, 2, 3], [3, 6, 3.5], 0], [[5, 2, 3], [7, 8, 3.5], 1], [[1, 6, 3], [3, 8, 3.5], 0],
    ]);
    assert.equal(Undo.starts, 0);
    relief({...args, ...commit});
    assert.ok(Cube.all.every(c => c.parent === parent));
    assert.equal(Undo.history.length, 1);
    assert.equal(Undo.history[0].elements.length, 3);
});

test('guard, ancestor lock, format limits and quantity fail before editing', () => {
    const seed = source();
    const arrayArgs = {...commit, source: seed.uuid, count: 3, mode: 'linear', step: [1, 0, 0]};
    assert.throws(() => shell({...box, previewOnly: false}), {code: 'PROJECT_GUARD_REQUIRED'});
    assert.throws(() => shell({...box, ...commit, projectId: 'other'}), {code: 'PROJECT_CHANGED'});
    assert.throws(() => relief({...commit, grid: [[1]], expectedRevision: 0}), {code: 'REVISION_CONFLICT'});
    const outer = new Group('outer');
    outer.locked = true;
    seed.parent = new Group('inner', outer);
    assert.throws(() => array(arrayArgs), {code: 'TARGET_LOCKED'});
    assert.throws(() => shell({...commit, ...box, parent: 'inner'}), {code: 'TARGET_LOCKED'});
    outer.locked = false;
    Format.cube_size_limiter = {test: (_, {to}) => to[0] > 4};
    assert.throws(() => array(arrayArgs), {code: 'CUBE_SIZE_LIMIT'});
    assert.throws(() => array({...arrayArgs, count: 258}), z.ZodError);
    assert.throws(() => relief({...commit, grid: [[1], [1, 2]]}), {code: 'INVALID_GRID'});
    const grid = Array.from({length: 17}, (_, y) => Array.from({length: 17}, (_, x) => (x + y) % 2 + 1));
    assert.throws(() => relief({...commit, grid}), {code: 'INVALID_COUNT'});
    assert.equal(Undo.starts, 0);
});

test('partial native creation rolls back as one transaction', () => {
    Format.cube_size_limiter = {test: () => Cube.all.length === 2};
    assert.throws(() => shell({...box, ...commit}), {code: 'CUBE_SIZE_LIMIT'});
    assert.equal(Undo.starts, 1);
    assert.equal(Undo.history.length, 0);
    assert.equal(Cube.all.length, 0);
    assert.deepEqual(events, ['ysm_model_cancelled']);
});
