import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import * as THREE from 'three';
import {z} from 'zod';
import {gapTools, prepareGapCandidate, resetGapCandidates} from '../src/gap.js';
import {geometryFor} from '../src/geometry.js';

class Cube {
    static all = [];
    static selected = [];
}

class Group {
    static all = [];
}

const fitTool = gapTools(z).find(tool => tool.name === 'fit_gap_cube');
const fit = args => fitTool.execute(fitTool.parameters.parse({visualize: false, uvMode: 'none', ...args}));
const best = result => result.candidates[0] ?? result.closestCandidate;
const add = ({uuid = 'fill', name = uuid, ...spec}) => {
    const cube = Object.assign(new Cube(), {uuid, name, parent: 'root', faces: {}, origin: [0, 0, 0], rotation: [0, 0, 0]}, spec);
    Cube.all.push(cube);
    return cube;
};
const aligned = () => [
    add({uuid: 'left', from: [0, 0, 0], to: [2, 4, 0.5]}),
    add({uuid: 'right', from: [3, 0, 0], to: [5, 4, 0.5], origin: [5, 0, 0]}),
];
const shapeSnapshot = () => JSON.stringify(Cube.all.map(({uuid, from, to, origin, rotation, faces}) => ({uuid, from, to, origin, rotation, faces})));

beforeEach(() => {
    Object.assign(globalThis, {THREE, Cube, Group, Texture: {all: []},
        Format: {id: 'bedrock', bone_rig: true, rotate_cubes: true, euler_order: 'ZYX'}, Modes: {selected: {id: 'edit'}},
        Project: {uuid: 'gap-visible-envelope-test', texture_width: 128, texture_height: 128}});
    Cube.all = [];
    Group.all = [];
    resetGapCandidates();
});

test('参考面和评分模式保留用户明确的最严格凸起限制', () => {
    aligned();
    const before = shapeSnapshot();
    const result = fit({sources: ['left', 'right'], referenceFaces: [{cube: 'left', face: 'north'}, {cube: 'right', face: 'north'}],
        scoringMode: 'author_style', maxExternalProtrusion: 0.013, maxProtrusion: 0.02,
        preserveOuterContour: false, targetInset: 0.008, mode: 'single'});
    assert.equal(result.status, 'candidates_ready');
    assert.equal(result.constraints.maxExternalProtrusion, 0.013);
    assert.equal(result.constraints.targetInset, 0.008);
    assert.deepEqual(result.selectedSeam.referenceFaces.map(item => item.face), ['north', 'north']);
    const candidate = result.candidates[0];
    assert.ok(candidate.hardConstraintsSatisfied);
    assert.ok(candidate.maxExternalProtrusion <= 0.013);
    assert.equal(candidate.visibleGapArea, 0);
    assert.ok(candidate.affectedViews.includes('front'));
    assert.ok(Math.abs(Object.values(candidate.scoreBreakdown).reduce((sum, term) => sum + term, 0) - candidate.score) < 0.00001);
    assert.equal(shapeSnapshot(), before);
});

test('非对称自由端在虚拟场景求解，共枢轴包边以同一事务同步缩短', () => {
    const [left, right] = aligned();
    const edge = add({uuid: 'left-trim', from: [0, 0, -0.01], to: [2, 0.1, 0.07]});
    const original = shapeSnapshot();
    const result = fit({sources: [left.uuid, right.uuid], allowSourceResize: true, trimAmounts: [0.22, 0],
        allowVisibleOverlap: true, mode: 'single', allowAsymmetricTrim: true});
    assert.equal(result.status, 'candidates_ready', JSON.stringify(result.closestCandidate));
    const candidate = result.candidates[0];
    assert.deepEqual(candidate.sourceResizes.map(item => [item.cube, item.amount]), [[left.uuid, 0.22]]);
    assert.deepEqual(candidate.accessoryResizes.map(item => [item.cube, item.amount, item.accessoryFor]), [[edge.uuid, 0.22, left.uuid]]);
    assert.equal(shapeSnapshot(), original);
    const plan = prepareGapCandidate({candidateId: candidate.id});
    assert.deepEqual(new Set(plan.elements), new Set([left, edge]));
    const committed = plan.apply({createCube: (spec, parent) => add({...spec, parent}), afterCommit: fn => fn()});
    assert.equal(committed.applied, true);
    assert.deepEqual(committed.resized, [left.uuid, edge.uuid]);
    assert.equal(left.to[0], 1.78);
    assert.equal(edge.to[0], 1.78);
    assert.equal(right.from[0], 3);
    for (const resize of [...candidate.sourceResizes, ...candidate.accessoryResizes]) {
        const cube = Cube.all.find(item => item.uuid === resize.cube);
        const fixed = geometryFor(cube, {pose: 'edit', includeInflate: false}).vertices[Number(resize.fixedVertex.slice(1))];
        assert.ok(fixed.distanceTo(new THREE.Vector3(...resize.fixedPosition)) < 0.000001);
    }
});

test('邻块穿入上限与可见重叠和外凸上限独立', () => {
    aligned();
    add({uuid: 'obstacle', from: [2.2, 0.5, -0.02], to: [2.7, 2, 0.52]});
    const params = {sources: ['left', 'right'], maxExternalProtrusion: 0.02, mode: 'single'};
    const blocked = best(fit(params));
    assert.ok(blocked.blockers.includes('NEARBY_GEOMETRY_COLLISION'));
    assert.ok(blocked.visibleOverlapArea > 0);
    assert.ok(blocked.evidence.maxNeighborPenetration > 0.02);
    const blockedFromBack = best(fit({...params, views: ['back']}));
    assert.equal(blockedFromBack.visibleOverlapArea, blocked.visibleOverlapArea);
    assert.deepEqual(blockedFromBack.blockers, blocked.blockers);
    const allowed = best(fit({...params, allowVisibleOverlap: true}));
    assert.ok(allowed.hardConstraintsSatisfied);
    assert.ok(allowed.maxExternalProtrusion <= 0.02);
    const capped = best(fit({...params, allowVisibleOverlap: true, maxNeighborPenetration: 0.005}));
    assert.ok(capped.blockers.includes('NEARBY_GEOMETRY_COLLISION'));
    assert.equal(capped.candidateId, null);
});

test('手动旋转和缩短参数经过同一套硬约束', () => {
    aligned();
    const params = {sources: ['left', 'right'], mode: 'single', candidateRotation: [0, 12, 0], maxExternalProtrusion: 0.02};
    const result = fit(params);
    assert.ok(result.examinedCount > 0);
    for (const candidate of [...result.candidates, ...result.rejectedCandidates]) {
        assert.equal(candidate.strategy, 'manual_rotation');
        assert.deepEqual(candidate.specs[0].rotation, params.candidateRotation);
    }
    assert.throws(() => fit({...params, trimAmounts: [0.1, 0]}), {code: 'INCOMPATIBLE_CONSTRAINTS'});
    assert.throws(() => fit({...params, allowSourceResize: true, trimAmounts: [0.5, 0], maxTrim: 0.4}), {code: 'INCOMPATIBLE_CONSTRAINTS'});
    assert.throws(() => fit({...params, allowSourceResize: true, allowAsymmetricTrim: false, trimAmounts: [0.1, 0]}),
        {code: 'INCOMPATIBLE_CONSTRAINTS'});
});
