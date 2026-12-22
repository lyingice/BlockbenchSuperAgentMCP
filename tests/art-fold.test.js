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
const tool = gapTools(z).find(item => item.name === 'fit_gap_cube');
const sources = ['left', 'right'];
const fit = (args, face = 'north') => tool.execute(tool.parameters.parse({sources, visualize: false, mode: 'single', uvMode: 'none',
    referenceFaces: sources.map(cube => ({cube, face})), ...args}));
const add = spec => {
    const cube = Object.assign(new Cube(), {parent: 'root', faces: {}, origin: [0, 0, 0], rotation: [0, 0, 0]}, spec);
    Cube.all.push(cube);
    return cube;
};
beforeEach(() => {
    Object.assign(globalThis, {THREE, Cube, Group, Texture: {all: []}, Modes: {selected: {id: 'edit'}},
        Format: {id: 'bedrock', bone_rig: true, rotate_cubes: true, euler_order: 'ZYX'},
        Project: {uuid: 'art-fold', texture_width: 128, texture_height: 128}});
    resetGapCandidates();
    Cube.all = [];
    sources.forEach((uuid, i) => add({uuid, name: uuid, from: [3 * i, 0, 0], to: [3 * i + 2, 4, 0.5]}));
});

test('外提产生多个可应用的不同偏移，提交与预览一致', () => {
    const before = JSON.stringify(Cube.all);
    const {candidates} = fit({intent: 'raised_pleat'});
    assert.equal(JSON.stringify(Cube.all), before);
    assert.deepEqual(candidates.map(item => item.actualOffset).sort((a, b) => a - b), [0.005, 0.01, 0.015]);
    for (const item of candidates) {
        assert.equal(item.intent, 'raised_pleat');
        assert.deepEqual(item.offsetNormal, [0, 0, -1]);
        assert.ok(Math.abs(item.specs[0].from[2] + item.actualOffset) < 1e-6);
    }
    const choice = candidates[1];
    const plan = prepareGapCandidate({candidateId: choice.candidateId});
    plan.apply({createCube: spec => add({...spec, uuid: 'joined'}), afterCommit: fn => fn()});
    assert.deepEqual(Cube.all[2].from, choice.specs[0].from);
});

test('旋转后的反面内沉按世界法线测量，五档均可区分', () => {
    for (const cube of Cube.all) cube.rotation = [0, 30, 0];
    const {candidates} = fit({intent: 'inset_join', offsetRange: [0.02, 0.1], candidateCount: 5}, 'south');
    assert.deepEqual(candidates.map(item => item.actualOffset).sort((a, b) => a - b), [-0.1, -0.08, -0.06, -0.04, -0.02]);
    const face = geometryFor(Cube.all[0], {pose: 'edit'}).faces.find(item => item.id === 'south');
    for (const item of candidates) {
        assert.ok(face.normal.distanceTo(new THREE.Vector3(...item.offsetNormal)) < 1e-6);
        const piece = geometryFor(add(item.specs[0]), {pose: 'edit'});
        const measured = Math.max(...piece.vertices.map(v => v.clone().sub(face.center).dot(face.normal)));
        assert.ok(Math.abs(measured - item.actualOffset) < 1e-6);
    }
});

test('外提不能放宽硬限制或绕过邻块检测', () => {
    const params = {intent: 'raised_pleat', offsetRange: [0.04, 0.1], maxExternalProtrusion: 0.12};
    const blocked = fit({...params, maxProtrusion: 0.02});
    assert.equal(blocked.candidateCount, 0);
    assert.ok(blocked.closestCandidate.blockers.includes('PROTRUSION_LIMIT'));
    assert.equal(blocked.closestCandidate.candidateId, null);
    assert.ok(fit(params).candidateCount > 0);
    add({uuid: 'other', from: [2.2, 0.5, -0.2], to: [2.7, 2, 0.52]});
    const collision = fit({...params, maxNeighborPenetration: 0});
    assert.equal(collision.candidateCount, 0);
    assert.ok(collision.closestCandidate.blockers.includes('NEARBY_GEOMETRY_COLLISION'));
});

test('幅度须非负有序且有意图，未启用不改变报告', () => {
    assert.throws(() => fit({intent: 'inset_join', offsetRange: [-1, 0]}), z.ZodError);
    assert.throws(() => fit({intent: 'inset_join', offsetRange: [1, 0]}), {code: 'INCOMPATIBLE_CONSTRAINTS'});
    assert.throws(() => fit({offsetRange: [0, 1]}), {code: 'INCOMPATIBLE_CONSTRAINTS'});
    const result = fit({});
    assert.ok(!('offsetRange' in result.constraints));
    assert.ok(!('actualOffset' in result.candidates[0]));
});
