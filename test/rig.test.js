import {test, beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {z} from 'zod';
import {rigTools} from '../src/rig.js';
import {installProjectState, projectState} from '../src/transaction.js';

const [audit, motion] = rigTools(z).map(tool => args => tool.execute(tool.parameters.parse(args)));
const idle = {template: 'idle', name: 'animation.test.idle', boneMap: {body: 'Body', head: 'id-Head'}};
const walk = {template: 'walk', name: 'animation.test.walk', boneMap: {
    leftArm: 'LeftArm', rightArm: 'RightArm', leftLeg: 'LeftLeg', rightLeg: 'RightLeg',
}};
const old = Object.freeze({name: 'old'});

class Bone {
    constructor(name, parent = 'root', origin = [0,0,0]) {
        Object.assign(this, {name, parent, origin, uuid: `id-${name}`, children: []});
        Bone.all.push(this);
        if (parent !== 'root') parent.children.push(this);
    }
}
class Box {
    constructor(parent, from, to) {
        Object.assign(this, {parent, from, to, origin: [0,0,0], uuid: 'box', name: 'box'});
        parent.children.push(this);
    }
}
class Clip {
    constructor(data) { Object.assign(this, data, {uuid: 'new', keys: {}}); }
    getBoneAnimator(bone) {
        const frames = this.keys[bone.uuid] = [];
        return {addKeyframe: frame => frames.push(frame)};
    }
    add(undo) {
        assert.equal(undo, false);
        Animator.animations.push(this);
    }
}

beforeEach(t => {
    const events = {};
    Bone.all = [];
    Object.assign(globalThis, {THREE, Group: Bone, Cube: Box, Animation: Clip, Animator: {animations: [old]},
        Project: {uuid: 'p', saved: true}, Modes: {selected: {id: 'edit'}}, Format: {bone_rig: true, animation_mode: true, rotate_cubes: true},
        Blockbench: {on(event, fn) { events[event] = fn; }, removeListener() {}},
        Undo: {history: ['previous','redo'], index: 1,
            initEdit(before) { this.current_save = before; },
            finishEdit(label, after) {
                const entry = {before: this.current_save, after};
                this.history.splice(this.index++, 1, entry);
                delete this.current_save;
                Project.saved = false;
                events.finished_edit();
                return entry;
            },
            cancelEdit(revert) { assert.equal(revert, false); delete this.current_save; },
        },
    });
    t.after(installProjectState());
    new Bone('Body');
    new Bone('Head');
});

function submit() {
    return {...idle, previewOnly: false, projectId: 'p', expectedRevision: projectState().revision};
}

test('audit measures rotated cube surface, not enclosing AABB, in a rotated hierarchy', () => {
    const body = Group.all[0];
    body.rotation = [0,0,90];
    const arm = new Bone('LeftArm', body, [2,0,0]);
    const cube = new Box(arm, [-2,1,-1], [6,1.2,1]);
    cube.origin = arm.origin;
    cube.rotation = [0,0,45];
    const result = audit({});
    const joint = result.joints.find(j => j.role === 'leftArm');
    assert.ok(new THREE.Vector3(...joint.worldPivot).distanceTo(new THREE.Vector3(0,2,0)) < 1e-8);
    assert.ok(Math.abs(joint.nearest.distance - 1) < 1e-8);
    assert.ok(result.issues.some(issue => issue.code === 'PIVOT_OFFSET' && issue.role === 'leftArm'));
    assert.equal(result.joints[0].sampledCubes, 0);
    assert.equal(result.issues.filter(issue => issue.code === 'MISSING_BONE').length, 3);
    assert.ok(!audit({tolerance: 1}).issues.some(issue => issue.code === 'PIVOT_OFFSET'));
});

test('nested geometry containing pivot is not an offset; empty controllers lack evidence', () => {
    new Box(new Bone('hair', Group.all[1]), [-1,-1,-1], [1,1,1]);
    const report = audit({tolerance: 0});
    assert.equal(report.joints[1].nearest.distance, 0);
    assert.ok(!report.issues.some(issue => issue.role === 'head'));
    assert.ok(report.issues.some(issue => issue.code === 'NO_CUBE_EVIDENCE' && issue.role === 'body'));
});

test('ambiguous exported names, missing or reused mappings stop before Undo', () => {
    assert.throws(() => motion({...idle, boneMap: {}}), {code: 'MISSING_MAPPING'});
    assert.throws(() => motion({...idle, boneMap: {body: 'Body', head: 'Body'}}), {code: 'REUSED_BONE'});
    new Bone('head');
    assert.deepEqual(audit({}).issues.find(i => i.code === 'AMBIGUOUS_BONE').candidates, ['id-Head','id-head']);
    assert.throws(() => motion(submit()), {code: 'AMBIGUOUS_BONE'});
    assert.equal(Undo.current_save, undefined);
});

test('default preview produces opposing limb cycles without creating a native animation', () => {
    Object.values(walk.boneMap).forEach(name => new Bone(name));
    globalThis.Animation = undefined;
    const {animation, applied} = motion(walk);
    assert.equal(applied, false);
    assert.equal(animation.tracks.length, 4);
    for (const {frames} of animation.tracks) {
        assert.deepEqual(frames[0].rotation, frames.at(-1).rotation);
        assert.equal(frames.at(-1).time, animation.length);
    }
    assert.equal(animation.tracks[2].frames[0].rotation[0], -animation.tracks[3].frames[0].rotation[0]);
    assert.deepEqual(Animator.animations, [old]);
    assert.equal(Undo.index, 1);
});

test('writes require fresh project and revision, unique name and no concurrent edit', () => {
    assert.throws(() => motion({...idle, previewOnly: false}), {code: 'PROJECT_GUARD_REQUIRED'});
    assert.throws(() => motion({...submit(), projectId: 'other'}), {code: 'PROJECT_CHANGED'});
    assert.throws(() => motion({...submit(), expectedRevision: 0}), {code: 'REVISION_CONFLICT'});
    assert.throws(() => motion({...submit(), name: 'OLD'}), {code: 'ANIMATION_EXISTS'});
    Undo.current_save = {other: true};
    assert.throws(() => motion(submit()), {code: 'EDIT_IN_PROGRESS'});
    assert.deepEqual(Undo.current_save, {other: true});
    assert.deepEqual(Animator.animations, [old]);
});

test('native Undo tracks only new clip and returns advanced revision', () => {
    Modes.selected.id = 'animate';
    const args = submit();
    const result = motion(args);
    const clip = Animator.animations[1];
    assert.equal(result.applied, true);
    assert.ok(result.revision > args.expectedRevision);
    assert.equal(Animator.animations[0], old);
    assert.equal(result.animation.uuid, clip.uuid);
    assert.deepEqual(Undo.history[1], {before: {animations: []}, after: {animations: [clip]}});
    assert.equal(clip.keys['id-Head'].length, 5);
    assert.deepEqual(clip.keys['id-Body'][2].data_points, [{x:-2,y:0,z:0}]);
    assert.throws(() => motion(args), {code: 'REVISION_CONFLICT'});
});

for (const step of ['add', 'finish']) test(`rollback after ${step} failure preserves old animation and redo history`, () => {
    if (step === 'add') globalThis.Animation = class extends Clip { add(undo) { super.add(undo); throw Error('failure'); } };
    else {
        const finish = Undo.finishEdit;
        Undo.finishEdit = function (...args) { finish.apply(this, args); throw Error('failure'); };
    }
    assert.throws(() => motion(submit()), /failure/);
    assert.deepEqual(Animator.animations, [old]);
    assert.equal(Undo.current_save, undefined);
    assert.equal(Undo.index, 1);
    assert.deepEqual(Undo.history, ['previous','redo']);
    assert.equal(Project.saved, true);
});
