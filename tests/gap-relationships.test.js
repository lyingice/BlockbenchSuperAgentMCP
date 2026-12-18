import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import * as THREE from 'three';
import {z} from 'zod';
import {gapTools, prepareGapCandidate, resetGapCandidates} from '../src/gap.js';
import {geometryFor, geometryForSpec} from '../src/geometry.js';
import {closestSegments, inspectBoxPair, inspectModelGeometry, relationshipTools, sharedLowerCorners} from '../src/relationships.js';
import {installProjectState} from '../src/transaction.js';

class Group {
    static all = [];

    constructor(spec) {
        Object.assign(this, {parent: 'root', rotation: [0, 0, 0], origin: [0, 0, 0], children: []}, spec);
    }
}

class Cube {
    static all = [];
    static selected = [];

    constructor(spec) {
        Object.assign(this, {parent: 'root', rotation: [0, 0, 0], origin: [0, 0, 0], faces: {}, visibility: true}, spec);
        this.from = [...spec.from];
        this.to = [...spec.to];
        this.faces = Object.fromEntries(Object.entries(this.faces).map(([id, properties]) => [id, {
            ...properties,
            getTexture: properties.getTexture ?? (() => globalThis.Texture?.all.find(texture => texture.uuid === this.faces[id].texture)),
        }]));
    }
}

const gap = Object.fromEntries(gapTools(z).map(tool => [tool.name, tool.execute]));
const query = Object.fromEntries(relationshipTools(z).map(tool => [tool.name, tool.execute]));
const box = (uuid, from, to, extras = {}) => ({name: uuid, uuid, from, to, origin: [0, 0, 0], rotation: [0, 0, 0], ...extras});
const geo = spec => geometryForSpec(spec, spec.parent);
const add = spec => {
    const cube = new Cube(spec);
    Cube.all.push(cube);
    return cube;
};
const alignedSources = (parent = 'root') => [
    add(box('left', [0, 0, 0], [2, 4, 0.5], {parent})),
    add(box('right', [3, 0, 0], [5, 4, 0.5], {parent})),
];
const near = (actual, expected, tolerance = 1e-5) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≈ ${expected}`);
const previewFit = args => gap.fit_gap_cube({visualize: false, uvMode: 'none', candidateCount: 1, ...args});

beforeEach(() => {
    Cube.all = [];
    Cube.selected = [];
    Group.all = [];
    Object.assign(globalThis, {
        THREE, Cube, Group,
        Format: {id: 'bedrock', bone_rig: true, rotate_cubes: true, euler_order: 'ZYX'},
        Project: {uuid: 'test-project', texture_width: 16, texture_height: 16},
        Modes: {selected: {id: 'edit'}}, Texture: {all: []},
    });
});

test('SAT 排除世界 AABB 重叠的斜长方体，并给出真实分离距离', () => {
    const rotation = [0, 0, 45];
    const shift = Math.SQRT1_2 * 0.6;
    const first = geo(box('a', [-3, -0.15, -0.2], [3, 0.15, 0.2], {rotation}));
    const second = geo(box('b', [-3 - shift, -0.15 + shift, -0.2], [3 - shift, 0.15 + shift, 0.2],
        {rotation, origin: [-shift, shift, 0]}));
    assert.equal(first.bounds.intersectsBox(second.bounds), true);
    const result = inspectBoxPair(first, second);
    assert.equal(result.relationship, 'separated');
    assert.equal(result.intersection.intersects, false);
    near(result.distance, 0.3);
    near(result.intersection.separation, 0.3);
});

test('有限面最近点可位于面内，斜交有限边最近点可位于两个边内', () => {
    const a = geo(box('a', [0, 0, 0], [10, 1, 10]));
    const b = geo(box('b', [4, 1.25, 4], [5, 2, 5]));
    const relation = inspectBoxPair(a, b);
    near(relation.distance, 0.25);
    assert.ok(relation.nearestVertexPair.distance > 4);
    assert.deepEqual([relation.nearestFacePair.a, relation.nearestFacePair.b], ['up', 'down']);
    near(relation.nearestFacePair.projectedArea, 1);
    assert.deepEqual(relation.nearestFacePair.pointA, [4.5, 1, 4.5]);
    assert.equal(relation.faceDistances.length, 36);
    const points = [[-2, 0, 0], [2, 0, 0], [0, -2, 1], [0, 2, 1]].map(point => new THREE.Vector3(...point));
    const nearest = closestSegments(...points);
    near(nearest.distance, 1);
    near(nearest.s, 0.5);
    near(nearest.t, 0.5);
});

test('内部包覆、实体接触及薄面交叉分别分类', () => {
    const outer = geo(box('outer', [0, 0, 0], [4, 4, 4]));
    const inner = geo(box('inner', [1, 1, 1], [2, 2, 2]));
    const touching = geo(box('touching', [4, 1, 1], [5, 2, 2]));
    const plane = geo(box('plane', [-1, 1, 2], [5, 3, 2]));
    const incident = inspectBoxPair(outer, inner);
    assert.equal(incident.relationship, 'contained');
    assert.equal(incident.distance, 0);
    near(incident.surfaceDistance, 1);
    assert.equal(inspectBoxPair(outer, touching).relationship, 'touching');
    const sheets = inspectBoxPair(outer, plane);
    assert.equal(sheets.relationship, 'surface_intersection');
    assert.deepEqual(sheets.intersection.ranks, [3, 2]);
    assert.equal(sheets.intersection.hasVolume, false);
    assert.equal(inspectModelGeometry([outer, inner], 'intersections').summary.overlapWithoutExteriorEvidence, 1);
});

test('共面检查要求有限重合面积，并尊重禁用面和透明贴图', () => {
    const faceNames = ['north', 'east', 'south', 'west', 'up', 'down'];
    const faces = Object.fromEntries(faceNames.map(key => [key, {texture: key === 'north' ? false : null}]));
    const a = add(box('a', [0, 0, 0], [2, 2, 1], {faces}));
    const b = add(box('b', [1, 0, 0], [3, 2, 1], {faces: structuredClone(faces)}));
    const c = add(box('c', [2, 0, 0], [4, 2, 1], {faces: structuredClone(faces)}));
    const geometry = cube => geometryFor(cube, {pose: 'edit'});
    const edgeOnly = inspectBoxPair(geometry(a), geometry(c)).coplanarContacts;
    assert.equal(edgeOnly.some(contact => contact.a === 'north' && contact.b === 'north'), false);
    const affected = query.inspect_z_fighting({ids: ['a', 'b'], views: ['front']}).issues;
    assert.equal(affected.length, 1);
    near(affected[0].evidence.area, 2);
    assert.ok(affected[0].confidence > 0.85);
    b.faces.north = {texture: 'alpha-test', uv: [0, 0, 1, 1], getTexture: () => ({uv_width: 1, uv_height: 1,
        canvas: {width: 1, height: 1, getContext: () => ({getImageData: () => ({data: [0, 0, 0, 0]})})}})};
    assert.equal(query.inspect_z_fighting({ids: ['a', 'b'], views: ['front']}).issues.length, 0);
    b.faces.north = {texture: null};
    assert.equal(query.inspect_z_fighting({ids: ['a', 'b'], views: ['front']}).issues.length, 0);
});

test('作者样式的四块接缝能同时证明内部相交、共用下角和外侧开缝', () => {
    add(box('Front', [-4, 18, -12], [4, 29, -11], {origin: [0, 15, -11], rotation: [30, 0, 0]}));
    add(box('FrontFold', [-12, 18.0981, -10.366], [-4, 29.0981, -9.366],
        {origin: [-4, 18.0981, -10.366], rotation: [28.07555, 11.0311, -19.7339], inflate: -0.001}));
    add(box('Side', [-15.375, 18, 0], [-14.375, 29, 8], {origin: [-14.375, 16, 4], rotation: [0, 0, -30]}));
    add(box('SideFold', [-14.241, 18.2321, -8], [-13.241, 29.2321, 0],
        {origin: [-14.241, 18.2321, 0], rotation: [22.5, 0, -30], inflate: -0.001}));
    const [mainA, a, mainB, b] = Cube.all.map(cube => geometryFor(cube));
    assert.equal(sharedLowerCorners(mainA, a)[0].foldVertexId, 'v1');
    assert.equal(sharedLowerCorners(mainB, b)[0].foldVertexId, 'v4');
    const pair = inspectBoxPair(a, b, {maxGap: 2});
    assert.equal(pair.relationship, 'partial_overlap');
    assert.equal(pair.gap.method, 'open_free_end_samples');
    const fit = previewFit({sources: ['Front', 'FrontFold', 'Side', 'SideFold'], surfaceMode: 'geometric_envelope'});
    assert.equal(fit.status, 'constraints_unsatisfied');
    assert.deepEqual(fit.selectedSeam.sources, ['FrontFold', 'SideFold']);
    assert.deepEqual(fit.selectedSeam.endFaces, ['west', 'north']);
    assert.equal(fit.selectedSeam.preservedLowerCorners.length, 2);
    assert.ok(fit.closestCandidate.blockers.includes('PROTRUSION_LIMIT'));
    assert.ok(fit.closestCandidate.maxProtrusion > 0.02);
    assert.equal(fit.closestCandidate.candidateId, null);
    assert.equal(Cube.all.length, 4);
});

test('嵌套父骨骼中预览保持工程只读，提交创建真实方块并在事务完成后消费候选', () => {
    const top = new Group({uuid: 'top', name: 'top', origin: [-2, 1, 1], rotation: [0, 23, 18]});
    const parent = new Group({uuid: 'parent', name: 'parent', parent: top, origin: [3, 2, 1], rotation: [12, 0, 19]});
    Group.all.push(top, parent);
    const [left, right] = alignedSources(parent);
    const sourceFrom = Cube.all.map(cube => [...cube.from]);
    const fit = previewFit({sources: [left.uuid, right.uuid], mode: 'single', allowInternalOverlap: false,
        anchors: [{cube: left.uuid, type: 'face', id: 'east'}, {cube: right.uuid, type: 'edge', id: 'e4'}]});
    assert.equal(fit.status, 'candidates_ready');
    assert.equal(fit.candidates[0].cubeCount, 1);
    near(fit.candidates[0].gapCoverage, 1);
    near(fit.candidates[0].maxProtrusion, 0);
    assert.deepEqual(Cube.all.map(cube => cube.from), sourceFrom);
    const request = {candidateId: fit.candidates[0].candidateId, projectId: fit.projectId, expectedRevision: fit.revision};
    const plan = prepareGapCandidate(request);
    assert.equal(plan.outliner, true);
    const callbacks = [];
    const result = plan.apply({createCube: (spec, bone) => add({...spec, uuid: 'filler', parent: bone}),
        afterCommit: callback => callbacks.push(callback)});
    assert.equal(result.added[0].parent, parent.uuid);
    assert.equal(Cube.all.length, 3);
    assert.equal(callbacks.length, 1);
    callbacks[0]();
    assert.throws(() => prepareGapCandidate(request), {code: 'CANDIDATE_NOT_FOUND'});
});

test('prepare 之后变更几何、工程或修订均阻止候选提交', () => {
    const [a, b] = alignedSources();
    const fit = previewFit({sources: ['left', 'right']});
    const request = {candidateId: fit.candidates[0].candidateId};
    const plan = prepareGapCandidate(request);
    const tx = {createCube: () => assert.fail('过期候选不得写入'), afterCommit: () => assert.fail('过期候选不得消费')};
    a.from[0] -= 0.1;
    assert.throws(() => plan.apply(tx), {code: 'CANDIDATE_STALE'});
    a.from[0] += 0.1;
    add(box('new-neighbour', [2.2, 0, 0], [2.8, 1, 0.5]));
    assert.throws(() => plan.apply(tx), {code: 'CANDIDATE_STALE'});
    Cube.all = [a, b];
    const project = globalThis.Project;
    globalThis.Project = {uuid: 'other-project'};
    assert.throws(() => plan.apply(tx), {code: 'PROJECT_CHANGED'});
    globalThis.Project = project;
    const hooks = new Map();
    globalThis.Blockbench = {on: (event, handler) => hooks.set(event, handler), removeListener: event => hooks.delete(event)};
    const stop = installProjectState();
    hooks.get('finished_edit')();
    assert.throws(() => plan.apply(tx), {code: 'CANDIDATE_STALE'});
    stop();
});

test('只允许轴对齐的格式仍可沿 Z 跨缝，独立 UV 缺少纹理时明确拒绝', () => {
    Format.rotate_cubes = false;
    add(box('first', [0, 0, 0], [0.5, 4, 2]));
    add(box('second', [0, 0, 3], [0.5, 4, 5]));
    const input = {sources: ['first', 'second'], mode: 'single'};
    const normal = previewFit(input);
    assert.equal(normal.status, 'candidates_ready');
    assert.deepEqual(normal.candidates[0].specs[0].rotation, [0, 0, 0]);
    const independent = previewFit({...input, uvMode: 'independent'});
    assert.equal(independent.status, 'constraints_unsatisfied');
    assert.ok(independent.closestCandidate.blockers.includes('UV_REFERENCE_UNAVAILABLE'));
});

test('碰撞证据区分接缝来源与邻块，并给出 SAT 穿透量', () => {
    alignedSources();
    add(box('nearby', [2.2, 0.5, 0.1], [2.7, 2, 0.4]));
    const fit = previewFit({sources: ['left', 'right'], maxProtrusion: 0.02, maxNeighborPenetration: 0.02, mode: 'single',
        surfaceMode: 'geometric_envelope'});
    const closest = fit.closestCandidate;
    assert.equal(fit.status, 'constraints_unsatisfied');
    assert.ok(closest.blockers.includes('NEARBY_GEOMETRY_COLLISION'));
    assert.ok(closest.evidence.contacts.some(contact => contact.role === 'seam_source'));
    const obstacle = closest.evidence.contacts.find(contact => contact.cubeId === 'nearby');
    assert.equal(obstacle.role, 'neighbor');
    near(closest.evidence.maxNeighborPenetration, obstacle.penetrationDepth);
    assert.ok(obstacle.penetrationDepth > 0.02);
});

test('分组贴图传给新建骨骼，清理及丢弃后候选无法提交', () => {
    Format.per_group_texture = true;
    const parent = new Group({name: 'source', uuid: 'source', texture: 'group-texture'});
    Group.all.push(parent);
    const sources = alignedSources(parent);
    for (const cube of sources) cube.faces.north = {texture: 'group-texture', uv: [0, 0, 1, 4]};
    const input = {sources: ['left', 'right'], newGroup: 'fill', uvMode: 'share', mode: 'single'};
    const fit = previewFit(input);
    assert.equal(fit.status, 'candidates_ready');
    const first = {candidateId: fit.candidates[0].id};
    assert.equal(gap.discard_gap_candidate(first).discarded, true);
    assert.throws(() => prepareGapCandidate(first), {code: 'CANDIDATE_NOT_FOUND'});
    const second = {candidateId: previewFit(input).candidates[0].id};
    const plan = prepareGapCandidate(second);
    plan.apply({
        createGroup: (spec, ancestor) => {
            assert.equal(ancestor, parent);
            assert.equal(spec.texture, parent.texture);
            const child = new Group({...spec, uuid: 'fill', parent: ancestor});
            Group.all.push(child);
            return child;
        },
        createCube: (spec, bone) => add({...spec, uuid: 'filler', parent: bone}),
        afterCommit: () => {},
    });
    resetGapCandidates();
    assert.throws(() => prepareGapCandidate(second), {code: 'CANDIDATE_NOT_FOUND'});
});

test('独立 UV 在事务准备时重算，并绑定到继承父级贴图的新骨骼', () => {
    Format.per_group_texture = true;
    const texture = {uuid: 'cloth', width: 32, height: 32, frameCount: 1,
        getUVWidth: () => 32, getUVHeight: () => 32,
        canvas: {width: 32, height: 32, getContext: () => ({
            getImageData: () => ({data: new Uint8ClampedArray(32 * 32 * 4)}),
        })}};
    Texture.all.push(texture);
    const parent = new Group({uuid: 'cloth-group', texture: texture.uuid});
    Group.all.push(parent);
    const sources = alignedSources(parent);
    for (const cube of sources) cube.faces.north = {texture: texture.uuid, uv: [0, 0, 2, 4], getTexture: () => texture};
    const fit = previewFit({sources: ['left', 'right'], newGroup: 'inset', uvMode: 'independent', copyPixels: false});
    assert.equal(fit.status, 'candidates_ready');
    const candidate = fit.candidates[0];
    assert.equal(candidate.uv.faces.length, 6);
    assert.ok(candidate.uv.faces.every(face => face.textureId === texture.uuid));
    const plan = prepareGapCandidate({candidateId: candidate.id});
    const remove = [];
    const result = plan.apply({
        createGroup: (spec, ancestor) => {
            const child = new Group({...spec, uuid: 'inset', parent: ancestor});
            Group.all.push(child);
            return child;
        },
        createCube: (cube, parent) => {
            assert.ok(cube instanceof Cube);
            cube.uuid = 'filler';
            cube.parent = parent;
            Cube.all.push(cube);
            return cube;
        },
        afterCommit: callback => remove.push(callback),
    });
    assert.equal(result.uvMode, 'independent');
    assert.ok(Object.values(Cube.all.at(-1).faces).every(face => face.getTexture() === texture && face.uv[0] !== face.uv[2]));
    remove[0]();
});
