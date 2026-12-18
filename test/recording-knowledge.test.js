import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import * as THREE from 'three';
import { z } from 'zod';
import { ensureRecordingStorage, installRecording, readRecordingCheckpoint, reconstructRecording, recordingTools } from '../src/recording.js';
import { modelingTools } from '../src/modeling.js';
import { knowledgeTools } from '../src/knowledge.js';

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADElEQVR42mNk+M/wHwAF/gL+X03aZwAAAABJRU5ErkJggg==';
const blockbench = new EventEmitter();
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'ysm-recording-test-'));
const recording = Object.fromEntries(recordingTools(z).map(tool => [tool.name, tool]));
const knowledge = Object.fromEntries(knowledgeTools(z).map(tool => [tool.name, tool]));
const run = (tool, args = {}) => tool.execute(tool.parameters.parse(args));
const rec = (tool, args) => run(recording[`modeling_record_${tool}`], args);
const know = (tool, args) => run(knowledge[`knowledge_${tool}`], args);
const clone = value => JSON.parse(JSON.stringify(value));

class Bone {
    static get all() { return Project.groups; }
}
class TestCube {
    static get all() { return Project.elements; }
    static get selected() { return Project.selected_elements; }
    constructor(spec) { Object.assign(this, cube(crypto.randomUUID()), clone(spec)); }
    addTo(parent) { this.parent = parent; }
    init() { Project.elements.push(this); }
}
const format = { id: 'free', bone_rig: false, rotate_cubes: true, euler_order: 'ZYX' };
function newProject(name) {
    const project = {
        name, uuid: crypto.randomUUID(), elements: [], groups: [], textures: [], selected_elements: [], selected_groups: [], saved: true,
        model_3d: new THREE.Group(), undo: { history: [], index: 0, initEdit: nativeBegin, finishEdit: nativeFinish, loadSave: nativeLoad },
        select() { globalThis.Project = project; },
        async close() { ModelProject.all.splice(ModelProject.all.indexOf(project), 1); },
    };
    ModelProject.all.push(project);
    project.select();
    return project;
}

function model() {
    return clone({ meta: { model_format: format.id, format_version: '5.0' },
        elements: Project.elements.map(({ parent, ...element }) => element),
        groups: Project.groups.map(({ mesh, ...group }) => group), outliner: [...Project.groups.map(group => ({
            uuid: group.uuid, isOpen: group.isOpen, children: Project.elements.filter(cube => cube.parent === group).map(cube => cube.uuid),
        })), ...Project.elements.filter(cube => !cube.parent?.uuid).map(cube => cube.uuid)],
        textures: Project.textures, resolution: { width: 16, height: 16 } });
}

function applyOutliner(outliner) {
    for (const object of outliner) {
        if (typeof object === 'string') continue;
        const group = Project.groups.find(item => item.uuid === object.uuid);
        for (const uuid of object.children) Project.elements.find(item => item.uuid === uuid).parent = group;
    }
}

function applyModel(data) {
    Project.elements = (data.elements || []).map(values => new TestCube(values));
    Project.groups = (data.groups || []).map(values => Object.assign(new Bone(), clone(values)));
    Project.textures = clone(data.textures);
    applyOutliner(data.outliner);
}

function nativeSave(aspects) {
    const save = model();
    const tracked = new Set(aspects.elements?.map(node => node.uuid));
    return {
        ...(aspects.elements ? { elements: Object.fromEntries(save.elements.filter(node => tracked.has(node.uuid)).map(node => [node.uuid, node])) } : {}),
        ...(aspects.groups ? { groups: save.groups.filter(node => aspects.groups.some(group => group.uuid === node.uuid)) } : {}),
        ...(aspects.outliner ? { outliner: save.outliner } : {}),
    };
}

function nativeBegin(aspects) {
    const save = this.current_save = nativeSave(aspects);
    blockbench.emit('init_edit', { aspects, save });
    return save;
}

function nativeFinish(action, aspects) {
    const entry = { type: 'edit', action, before: this.current_save, post: nativeSave(aspects) };
    delete this.current_save;
    this.history.splice(this.index, this.history.length - this.index, entry);
    this.index++;
    blockbench.emit('finished_edit', { message: action });
    return entry;
}

function nativeLoad(save, reference) {
    for (const uuid of Object.keys(reference.elements || {})) {
        if (!Object.hasOwn(save.elements || {}, uuid)) Project.elements = Project.elements.filter(item => item.uuid !== uuid);
    }
    for (const node of Object.values(save.elements || {})) {
        const previous = Project.elements.find(item => item.uuid === node.uuid);
        if (previous) Object.assign(previous, clone(node));
        else new TestCube(node).init();
    }
    if (save.outliner) applyOutliner(save.outliner);
}

function begin() {
    const save = model();
    Project.undo.current_save = save;
    blockbench.emit('init_edit', { aspects: {}, save });
    return save;
}

function finish(action, before) {
    const undo = Project.undo;
    const entry = { action, type: 'edit', before, post: model() };
    undo.history.splice(undo.index, undo.history.length - undo.index, entry);
    undo.index++;
    delete undo.current_save;
    blockbench.emit('finished_edit', { message: action });
    return entry;
}

function change(action, fn) {
    const before = begin();
    fn();
    return finish(action, before);
}

function history(operation) {
    const undo = Project.undo;
    const entry = operation === 'undo' ? undo.history[--undo.index] : undo.history[undo.index++];
    applyModel(entry[operation === 'undo' ? 'before' : 'post']);
    blockbench.emit(operation, { entry });
}

function cube(uuid = 'cube-1') {
    return { type: 'cube', uuid, name: '裙体', from: [0, 0, 0], to: [2, 5, 1], origin: [0, 0, 0],
        rotation: [0, 0, 0], inflate: 0, visibility: true, box_uv: false, uv_offset: [0, 0],
        faces: { north: { uv: [0, 0, 2, 5], rotation: 0, texture: 'texture-1' } } };
}

const sourceText = '固定下角。\r\n\r\n  给两块留一点空间，再补形。  ';
let recordingId;
let original;
let grantPermission = false;
const permissionRequests = [];

test.before(() => {
    Object.assign(globalThis, { THREE, Group: Bone, Cube: TestCube, Format: format, Formats: { free: format },
        Outliner: { get elements() { return Project.elements; } }, Texture: { get all() { return Project.textures; } },
        Modes: { selected: { id: 'edit' }, animate: false }, ModelProject: { all: [] }, Blockbench: blockbench,
        SystemInfo: { user_data_directory: home }, Preview: { selected: { id: 'main', camera: { zoom: 1 } } },
        Screencam: {
            screenshotPreview(preview, options, cb) { cb(`data:image/png;base64,${PNG}`); },
            advancedScreenshot(preview, options, cb) { cb(`data:image/png;base64,${PNG}`); },
        },
        Codecs: { project: { compile: model, parse: applyModel } }, setupProject() { newProject('Untitled'); },
        requireNativeModule(name, options) {
            if (name === 'path') return path;
            assert.equal(name, 'fs');
            assert.equal(options.scope, path.join(home, 'ysm-modeling'));
            permissionRequests.push(options.show_permission_dialog);
            return options.show_permission_dialog === true && grantPermission ? fs : undefined;
        },
    });
    Object.defineProperty(globalThis, 'Undo', { get: () => Project.undo, configurable: true });
    blockbench.dispatchEvent = (event, data) => blockbench.emit(event, data);
    blockbench.version = '5.2.4';
    blockbench.isOlderThan = version => version > blockbench.version;
    original = newProject('原工程');
});

test.after(() => fs.rmSync(home, { recursive: true, force: true }));

test('首次 MCP 调用静默检查权限，显式授权后录制和知识库共享访问权限', t => {
    t.after(installRecording());
    const requiresPermission = error => {
        assert.equal(error.code, 'LOCAL_STORAGE_PERMISSION_REQUIRED');
        assert.match(error.message, /工具 → YSM 建模教学录制.*授权本地存储/);
        return true;
    };
    assert.throws(() => rec('list'), requiresPermission);
    assert.throws(() => know('search', { query: '裙体' }), requiresPermission);
    assert.throws(() => rec('start'), requiresPermission);
    assert.deepEqual(permissionRequests, [false, false, false]);

    assert.throws(() => ensureRecordingStorage({ interactive: true }), requiresPermission);
    grantPermission = true;
    assert.equal(ensureRecordingStorage({ interactive: true }).fs, fs);
    assert.equal(ensureRecordingStorage().fs, fs);
    assert.equal(rec('list').total, 0);
    assert.equal(know('search').total, 0);
    assert.deepEqual(permissionRequests, [false, false, false, true, true]);
});

test('录制事务前后快照、附图、作者原文及 Undo 最终路径', t => {
    const cleanup = installRecording();
    t.after(cleanup);
    original.textures.push({ uuid: 'texture-1', source: `data:image/png;base64,${PNG}`, path: 'unneeded.png' });
    const start = rec('start', { title: '裙体转角镶嵌', author: '作者', scenario: '裙体', screenshots: 'before_after', views: ['view', 'top'] });
    recordingId = start.id;
    change('Add group', () => original.groups.push(Object.assign(new Bone(), { uuid: 'group-1', type: 'group',
        name: '骨骼', isOpen: true, origin: [0, 0, 0], rotation: [0, 0, 0] })));
    change('Add cube', () => original.elements.push({ ...cube(), parent: original.groups[0] }));
    change('Duplicate selection', () => original.elements.push({ ...cube('cube-2'), parent: original.groups[0] }));
    rec('mark', { type: 'mistake', text: '复制示例随后撤回。' });
    history('undo');
    history('redo');
    history('undo');
    const pending = begin();
    original.elements[0].rotation[0] = 90;
    applyModel(pending);
    delete original.undo.current_save;
    blockbench.emit('ysm_model_cancelled', { undoLabel: '临时预设', code: 'EDIT_CANCELLED' });
    const entry = change('顶点枢轴延伸方块', () => original.elements.push({ ...cube('cube-3'), parent: original.groups[0], rotation: [22.5, 0, 0] }));
    blockbench.emit('ysm_model_operation', { projectId: original.uuid, undoLabel: entry.action, entry,
        operation: { type: 'vertex_pivot_extrude', sourceCube: 'cube-1', createdCube: 'cube-3', selectedCorner: [1, -1, -1] } });
    rec('mark', { type: 'technique', text: sourceText, screenshot: true });
    const stopped = rec('stop');
    const data = rec('get', { id: start.id, operations: true });
    assert.equal(stopped.stepCount, 3);
    assert.deepEqual(data.steps.map(item => item.operation), ['create_group', 'create_cube', 'vertex_pivot_extrude']);
    assert.equal(data.steps[2].source, 'custom_event');
    assert.deepEqual(data.steps[2].parameters.selectedCorner, [1, -1, -1]);
    assert.equal(data.steps[2].after.nodes['cube-3'].matrix.length, 16);
    assert.equal(data.steps[2].after.nodes['cube-3'].parent, 'group-1');
    assert.deepEqual(data.steps[2].after.nodes['cube-3'].worldPivot, [0, 0, 0]);
    assert.deepEqual(data.steps[2].after.nodes['cube-3'].uv.faces.north.uv, [0, 0, 2, 5]);
    assert.deepEqual(data.operations.filter(row => row.kind === 'history').map(row => row.operation), ['undo', 'redo', 'undo', 'cancel']);
    assert.equal(data.annotations[1].text, sourceText);
    const images = rec('get', { id: start.id, step: 3, screenshot: true }).content;
    assert.deepEqual(images.map(item => item.type), ['text', 'image', 'image', 'image', 'image']);
    assert.equal(images[1].data, PNG);
    const exported = rec('export', { id: start.id });
    assert.match(exported.markdown, /常见错误[\s\S]*复制示例随后撤回/);
    assert.doesNotMatch(exported.markdown, /Duplicate selection/);
    assert.equal(rec('list').recordings[0].id, start.id);
    const final = JSON.parse(fs.readFileSync(path.join(stopped.directory, 'final.bbmodel'), 'utf8'));
    assert.deepEqual(final.elements.map(item => item.uuid), ['cube-1', 'cube-3']);
    assert.equal(final.textures[0].path, undefined);
});

test('回放使用独立工程，支持前后步并保留原工程和 Undo 历史', async () => {
    const before = original.undo.history.slice();
    const final = await rec('replay', { id: recordingId, step: 3 });
    assert.notEqual(final.projectId, original.uuid);
    assert.deepEqual(Project.elements.map(item => [item.uuid, item.parent.uuid, item.rotation[0]]),
        [['cube-1', 'group-1', 0], ['cube-3', 'group-1', 22.5]]);
    assert.equal(Project.textures[0].source, `data:image/png;base64,${PNG}`);
    assert.equal(final.annotations[0].text, sourceText);
    const prev = await rec('replay', { id: recordingId, action: 'previous' });
    assert.equal(prev.step, 2);
    assert.deepEqual(Project.elements.map(item => item.uuid), ['cube-1']);
    await assert.rejects(rec('replay', { id: recordingId, step: 99 }), /回放步数/);
    original.select();
    assert.deepEqual(original.undo.history, before);
    assert.deepEqual(original.elements.map(item => item.uuid), ['cube-1', 'cube-3']);
});

test('暂停期间只保留状态检查点，并跟踪已捕获事务的撤销', t => {
    const cleanup = installRecording();
    t.after(cleanup);
    const source = newProject('暂停测试');
    const { id } = rec('start');
    change('Add cube', () => source.elements.push(cube()));
    rec('pause');
    history('undo');
    change('Add cube', () => source.elements.push(cube('from-pause')));
    rec('resume');
    change('Rotate selection', () => { source.elements[0].rotation[0] = 15; });
    rec('stop');
    const data = rec('get', { id, operations: true });
    assert.deepEqual(data.steps.map(row => row.operation), ['checkpoint', 'rotate']);
    assert.ok(data.operations.find(row => row.operation === 'undo').duringPause);
    assert.equal(data.steps[0].after.nodes['from-pause'].type, 'cube');
});

test('参数回放独立执行建模器并校验结果，原生 Undo 编辑提供独立回放路径', async t => {
    t.after(installRecording());
    const source = newProject('参数回放');
    const base = new TestCube(cube('semantic-source'));
    source.elements.push(base);
    const tools = Object.fromEntries(modelingTools(z).map(tool => [tool.name, tool]));
    const { id } = rec('start');
    run(tools.resize_from_anchor, { source: base.uuid, axis: 'y', amount: -0.5, anchor: { type: 'side', side: 'from' } });
    const first = run(tools.adaptive_vertex_extrude, { source: base.uuid, axis: 'y', uvLayout: 'share', length: 2, rotation: [0, 0, 15] });
    run(tools.create_bent_cube_chain, { source: first.created[0].uuid, axis: 'y', segmentDefaults: { uvLayout: 'share', length: 1.5 },
        segments: [{ rotation: [0, 0, 10] }, { rotation: [0, 0, -10] }] });
    const { directory } = rec('stop');
    const expected = model();
    const rows = rec('get', { id }).steps;
    assert.ok(rows.every(row => row.source === 'custom_event' && row.semantic.method === 'tool_parameters'));
    const originalUndo = source.undo.history.slice();
    assert.equal(rec('export', { id, format: 'json' }).data.snapshots, undefined);
    const exported = rec('export', { id, format: 'json', includeFiles: true }).data;
    assert.deepEqual(exported.snapshots['final.bbmodel'], expected);
    assert.equal(Object.keys(exported.checkpointDeltas).length, 3);
    assert.equal(Object.keys(exported.replayPrograms).length, 3);
    const portable = reconstructRecording({ id });
    assert.equal(portable.status, 'complete');
    assert.deepEqual(portable.model, expected);
    const native = await rec('replay', { id, mode: 'native_delta', step: 3 });
    assert.equal(native.status, 'complete', JSON.stringify(native.evidence));
    assert.ok(native.evidence.steps.every(item => item.method === 'native_delta'));
    assert.deepEqual(model(), expected);

    source.select();
    fs.rmSync(path.join(directory, 'final.bbmodel'));
    fs.rmSync(path.join(directory, 'checkpoints'), { recursive: true });
    fs.rmSync(path.join(directory, 'replay'), { recursive: true });
    const exact = await rec('replay', { id, mode: 'semantic', step: 3 });
    assert.equal(exact.status, 'complete', JSON.stringify(exact.evidence));
    assert.deepEqual(exact.evidence.steps.map(item => item.method), Array(3).fill('tool_parameters'));
    assert.deepEqual(model(), expected);
    assert.equal(Project.undo.history.length, 3);
    source.select();
    assert.deepEqual(source.undo.history, originalUndo);
    assert.deepEqual(model(), expected);

    rows[0].semantic.args.amount = 1;
    fs.writeFileSync(path.join(directory, 'steps.json'), JSON.stringify(rows));
    const wrong = await rec('replay', { id, mode: 'semantic', step: 3 });
    assert.equal(wrong.status, 'incomplete');
    assert.equal(wrong.evidence.failure.reason, 'operation_result_mismatch');
    assert.equal(wrong.evidence.completedSteps, 0);
    assert.equal(wrong.projectId, undefined);
    assert.equal(Project, source);
});

test('增量快照恢复贴图与历史，未知编辑返回回放证据，并显式报告快照回退', async t => {
    t.after(installRecording());
    const source = newProject('增量历史');
    source.elements.push(new TestCube(cube('state-cube')));
    const pixel = `data:image/png;base64,${PNG}`;
    source.textures.push({ uuid: 'image', name: '样本', source: pixel });
    const { id } = rec('start');
    for (let step = 1; step <= 50; step++) change('Move selection', () => { source.elements[0].to[0] = 2 + step; });
    const beforePaint = model();
    change('Paint texture', () => { source.textures[0].source = `${pixel}updated`; });
    const final = model();
    history('undo');
    history('redo');
    const { directory } = rec('stop');
    const states = fs.readdirSync(path.join(directory, 'checkpoints'));
    assert.equal(states.filter(file => file.endsWith('.bbmodel')).length, 2);
    assert.equal(states.filter(file => file.endsWith('.json')).length, 49);
    const record = rec('get', { id, operations: true, limit: 100 });
    assert.equal(record.steps[50].after.checkpoint, record.operations.at(-1).after.checkpoint);
    assert.deepEqual(readRecordingCheckpoint(id, record.steps[49].after.checkpoint), beforePaint);
    assert.deepEqual(readRecordingCheckpoint(id, record.steps[50].after.checkpoint), final);
    assert.deepEqual(readRecordingCheckpoint(id, 'final.bbmodel'), final);
    const failed = await rec('replay', { id, mode: 'semantic', step: 51 });
    assert.equal(failed.status, 'incomplete');
    assert.equal(failed.evidence.failure.reason, 'verified_tool_event_missing');
    assert.equal(failed.evidence.failure.step, 1);
    assert.equal(Project, source);
    const fallback = await rec('replay', { id, mode: 'semantic', fallback: 'snapshot', step: 51 });
    assert.equal(fallback.status, 'fallback');
    assert.equal(fallback.requestedMode, 'semantic');
    assert.equal(fallback.mode, 'snapshot');
    assert.equal(fallback.evidence.failure.step, 1);
    assert.deepEqual(model(), final);
});

test('旧版录制保持快照与知识库读取，报告缺少可重放工具参数', async t => {
    t.after(installRecording());
    const source = newProject('旧版录制');
    source.elements.push(new TestCube(cube('legacy-cube')));
    const { id } = rec('start');
    change('Move selection', () => { source.elements[0].to[0] += 1; });
    const { directory } = rec('stop');
    const [row] = rec('get', { id }).steps;
    const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'manifest.json'), 'utf8'));
    manifest.schemaVersion = 1;
    delete manifest.initial.checksum;
    fs.writeFileSync(path.join(directory, 'manifest.json'), JSON.stringify(manifest));
    fs.copyFileSync(path.join(directory, 'final.bbmodel'), path.join(directory, 'checkpoints/0.bbmodel'));
    row.after.checkpoint = 'checkpoints/0.bbmodel';
    delete row.replay;
    delete row.semantic;
    fs.writeFileSync(path.join(directory, 'steps.json'), JSON.stringify([row]));
    assert.equal(reconstructRecording({ id }).evidence[0].reason, 'legacy_snapshot_only');
    assert.equal((await rec('replay', { id, mode: 'semantic', step: 1 })).evidence.failure.reason, 'legacy_snapshot_only');
    assert.equal((await rec('replay', { id, step: 1 })).mode, 'snapshot');
    assert.equal(Project.elements[0].to[0], 3);
});

test('本地知识库提供中文检索、截图、回放和显式作者审核', async () => {
    const item = know('add', { title: '裙体转角补形', category: 'clothing/skirt', author: '作者', recordingId,
        applicableScenarios: ['两个方块无法自然连接'], unsuitableScenarios: ['没有空隙'], originalNotes: sourceText,
        vertexSelection: [1, -1, -1], rotationParams: [22.5, 0, 0] });
    assert.equal(item.status, 'experimental');
    assert.throws(() => know('add', { title: '试作', category: 'hair', status: 'author_verified' }));
    const found = know('search', { query: '裙体转角有尖锐凸起，两个方块无法自然连接', category: 'clothing' });
    assert.equal(found.results[0].id, item.id);
    assert.match(found.results[0].thumbnail.file, /^screenshots\//);
    assert.deepEqual(found.results[0].rotationParams, [22.5, 0, 0]);
    assert.equal(know('get', { id: item.id, includeSteps: true }).steps.length, 3);
    assert.equal(know('get', { id: item.id }).originalNotes, sourceText);
    assert.equal(know('preview', { id: item.id, step: 3 }).content[1].data, PNG);
    assert.equal((await know('replay', { id: item.id, step: 3 })).knowledgeId, item.id);
    const review = { id: item.id, reviewer: '作者', status: 'author_verified', reason: '  已复核。\n保留空隙。' };
    assert.throws(() => know('review', review), /作者明确认可/);
    const verified = know('review', { ...review, authorConfirmed: true, expectedRevision: 1 });
    assert.equal(verified.status, 'author_verified');
    assert.equal(verified.reviews[0].reason, review.reason);
    assert.throws(() => know('update', { id: item.id, expectedRevision: 1, rotationParams: [15, 0, 0] }), /修订/);
    const updated = know('update', { id: item.id, expectedRevision: 2, rotationParams: [15, 0, 0] });
    assert.equal(updated.status, 'experimental');
    know('review', { ...review, status: 'rejected', authorConfirmed: true });
    assert.equal(know('search', { query: '裙体' }).total, 0);
    assert.equal(know('search', { query: '裙体', status: ['rejected'] }).total, 1);
    assert.throws(() => know('get', { id: '../invalid' }), /ID 无效/);
});
