import { geometryFor, modelError } from './geometry.js';
import { CHECKPOINT_INTERVAL, modelChecksums, modelEdits, readCheckpoint } from './recording-compact.js';
import { buildReplayOperation, rebuildModel, runSemanticOperation, semanticEvidence, stepEvidence } from './recording-replay.js';
import { projectState } from './transaction.js';

const VERSION = 2;
const MARKS = {
    correct: '正确示范', mistake: '错误示范', repair: '错误修复', technique: '重要技巧',
    caution: '注意事项', artistic: '艺术判断', parameter: '参数说明', note: '文字说明',
};
const VIEWS = ['view', 'north', 'south', 'west', 'east', 'top', 'bottom'];
const OPERATIONS = new Map(Object.entries({
    '顶点枢轴延伸方块': 'vertex_pivot_extrude', '曲折延伸方块': 'kink_extrude',
    '吸附旋转枢轴到顶点': 'snap_pivot_to_vertex', '一键换色': 'replace_color', '烘焙方块环境光遮蔽': 'bake_ao',
    '复制元素并分配新 uv': 'duplicate_with_new_uv', '为选中元素分配新 uv': 'assign_uv', 'z 轴位置微调': 'move',
    '割补：补块': 'polygon_gap_fill',
    'add cube': 'create_cube', 'add group': 'create_group', 'delete group': 'delete_group',
    'duplicate selection': 'duplicate', 'duplicate group': 'duplicate_group', 'duplicate elements': 'duplicate',
    'paste elements': 'paste', 'move elements in outliner': 'reorder_outliner',
    'resize': 'resize', 'move selection': 'move', 'rotate selection': 'rotate', 'rotate elements': 'rotate',
    'move pivot': 'change_pivot', 'change pivot point': 'change_pivot', 'applied mirror modeling': 'mirror',
    'auto uv': 'auto_uv', 'update auto uv': 'auto_uv', 'resize uv': 'resize_uv', 'rotate uv': 'rotate_uv',
    'rotate uv left': 'rotate_uv', 'rotate uv right': 'rotate_uv', 'flip uv': 'mirror_uv', 'mirror uv': 'mirror_uv',
    'paste uv': 'paste_uv', 'change uv size': 'resize_uv', 'change project uv settings': 'texture_resolution',
    'changed project resolution': 'texture_resolution', 'resize texture': 'resize_texture',
    'paint texture': 'paint_texture', 'paste into texture': 'paste_texture', 'add image as layer': 'add_layer',
}));
let storage;
let session;
let unload;
let panel;
let replay;
let replayTimer;
let replayBusy = false;

const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
const array = value => value?.toArray?.() ?? (value?.length != null ? Array.from(value) : undefined);
const equal = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const project = () => globalThis.Project || null;
const undoSystem = () => project()?.undo || globalThis.Undo;
const makeId = () => globalThis.crypto.randomUUID();
const errorText = error => error?.message || String(error);

function localData({ interactive = false } = {}) {
    if (storage) return storage;
    // Blockbench supplies these as lexical arguments of its bundled plugin script.
    const scopedRequire = typeof requireNativeModule === 'function' ? requireNativeModule
        : typeof require === 'function' ? require : undefined;
    const base = globalThis.SystemInfo?.user_data_directory;
    if (!base || !scopedRequire) throw new Error('需要 Blockbench 桌面版的本地数据目录。');
    const path = scopedRequire('path');
    const root = path.join(base, 'ysm-modeling');
    const fs = scopedRequire('fs', {
        scope: root,
        show_permission_dialog: interactive,
        message: '在 Blockbench 数据目录本地保存建模录制和知识条目。',
    });
    if (!fs) throw modelError('LOCAL_STORAGE_PERMISSION_REQUIRED',
        '请在 Blockbench 打开「工具 → YSM 建模教学录制」，点击「授权本地存储」并允许访问，然后重试。');
    return storage = { fs, path, root };
}

export function ensureRecordingStorage({ interactive = false } = {}) {
    return localData({ interactive });
}

export function writeLocalFile(file, value, encoding = 'utf8') {
    const { fs } = localData();
    const temporary = `${file}.${makeId()}.tmp`;
    try {
        fs.writeFileSync(temporary, value, encoding);
        fs.renameSync(temporary, file);
    } catch (error) {
        if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
        throw error;
    }
}

function recordingDir(id) {
    if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id ?? '')) throw new Error('录制 ID 无效。');
    const { root, path } = localData();
    return path.join(root, 'recordings', id);
}

function notify(error) {
    globalThis.Blockbench?.showQuickMessage?.(errorText(error), 4000);
    console.warn('[ysm-modeling]', error);
}

function stateContext(preview = globalThis.Preview?.selected) {
    const current = project();
    const camera = preview?.camera;
    return {
        ...projectState(), tool: globalThis.Toolbox?.selected?.id ?? current.tool ?? null,
        selected: [...(current.selected_elements || []), ...(current.selected_groups || [])].map(node => node.uuid),
        camera: camera && { id: preview.id, position: array(camera.position), target: array(preview.controls?.target),
            quaternion: array(camera.quaternion), orthographic: preview.isOrtho, zoom: camera.zoom, fov: camera.fov },
    };
}

function compileModel() {
    const codec = globalThis.Codecs?.project;
    if (!codec?.compile) throw new Error('Blockbench 的 bbmodel 编译器不可用。');
    const model = clone(codec.compile({ raw: true, backup: true, bitmaps: true, absolute_paths: false, history: false, editor_state: false }));
    // Collapse/expand state is editor UI and should not change the effective model path.
    function stripOutlinerUI(tree) {
        for (const node of tree || []) {
            if (typeof node !== 'object' || !node) continue;
            delete node.isOpen;
            stripOutlinerUI(node.children);
        }
    }
    stripOutlinerUI(model.outliner);
    for (const group of model.groups || []) delete group.isOpen;
    for (const texture of model.textures || []) {
        delete texture.path;
        delete texture.relative_path;
        delete texture.saved;
    }
    return model;
}

function snapshot(active) {
    const previous = active.current;
    const compiled = compileModel();
    const { model, edits } = previous ? modelEdits(previous.model, compiled) : { model: compiled, edits: [] };
    const nodes = Object.create(null);
    const scene = project().model_3d;
    scene?.updateWorldMatrix?.(true, false);
    const context = stateContext();
    const sceneState = [context.mode, globalThis.Modes?.animate, globalThis.Modes?.display, globalThis.Format?.id,
        array(scene?.matrixWorld?.elements)];
    const sameScene = equal(previous?.sceneState, sceneState);
    const groups = new Map((model.groups || []).map(node => [node.uuid, node]));
    const elements = new Map((model.elements || []).map(node => [node.uuid, node]));
    const frames = new Map();
    function groupFrame(group) {
        if (!group?.uuid) return null;
        if (frames.has(group.uuid)) return frames.get(group.uuid);
        const parent = groupFrame(group.parent);
        const record = groups.get(group.uuid);
        const last = previous?.frames.get(group.uuid);
        const frame = sameScene && record && last?.record === record && last.parent === parent ? last : { record, parent };
        frames.set(group.uuid, frame);
        return frame;
    }
    for (const group of project().groups || []) {
        const frame = groupFrame(group);
        if (frame === previous?.frames.get(group.uuid)) {
            nodes[group.uuid] = previous.nodes[group.uuid];
            continue;
        }
        const mesh = group.mesh;
        mesh?.updateWorldMatrix?.(true, false);
        const matrix = array(mesh?.matrixWorld?.elements);
        nodes[group.uuid] = { type: 'group', name: group.name, parent: group.parent?.uuid ?? null,
            origin: array(group.origin), rotation: array(group.rotation), matrix,
            worldPivot: matrix?.slice(12, 15), texture: group.texture, visible: group.visibility };
    }
    for (const cube of project().elements || []) {
        if (cube.type !== 'cube') continue;
        const record = elements.get(cube.uuid);
        const parent = groupFrame(cube.parent);
        const last = previous?.frames.get(cube.uuid);
        const frame = sameScene && record && last?.record === record && last.parent === parent ? last : { record, parent };
        frames.set(cube.uuid, frame);
        if (frame === last) {
            nodes[cube.uuid] = previous.nodes[cube.uuid];
            continue;
        }
        const geo = geometryFor(cube, { pose: 'edit' });
        nodes[cube.uuid] = { type: 'cube', name: cube.name, parent: cube.parent?.uuid ?? null,
            from: array(cube.from), to: array(cube.to), origin: array(cube.origin), rotation: array(cube.rotation),
            inflate: cube.inflate, visible: cube.visibility, matrix: array(geo.matrix?.elements ?? geo.matrix),
            dimensions: array(geo.dimensions), localDimensions: array(geo.originalSize), worldPivot: array(geo.worldPivot),
            uv: { boxUV: cube.box_uv, offset: array(cube.uv_offset), mirror: cube.mirror_uv,
                faces: Object.fromEntries(Object.entries(cube.faces || {}).map(([key, face]) => [key,
                    { uv: array(face.uv), rotation: face.rotation, texture: face.texture }])) } };
    }
    return { model, edits, nodes, context, frames, sceneState };
}

function remember(active) {
    const state = snapshot(active);
    if (active.current?.model === state.model) {
        return { ...state, hash: active.current.hash, checkpoint: active.current.checkpoint, depth: active.current.depth };
    }
    const hash = active.checksum(state.model);
    let existing = active.snapshots.get(hash);
    if (!existing) {
        const index = active.snapshots.size;
        const base = active.current;
        const compact = base && index % CHECKPOINT_INTERVAL !== 0 && base.depth < CHECKPOINT_INTERVAL - 1;
        const file = !base ? 'initial.bbmodel' : `checkpoints/${index}.${compact ? 'json' : 'bbmodel'}`;
        const content = compact ? { base: base.checkpoint, edits: state.edits } : state.model;
        writeLocalFile(localData().path.join(active.dir, file), JSON.stringify(content));
        existing = { checkpoint: file, depth: compact ? base.depth + 1 : 0 };
        active.snapshots.set(hash, existing);
    }
    return { ...state, hash, ...existing };
}

function changes(before, after) {
    const affected = [];
    const beforeNodes = {};
    const afterNodes = {};
    const types = new Set();
    for (const id of new Set([...Object.keys(before.nodes), ...Object.keys(after.nodes)])) {
        const a = before.nodes[id];
        const b = after.nodes[id];
        if (equal(a, b)) continue;
        affected.push(id);
        if (a) beforeNodes[id] = a;
        if (b) afterNodes[id] = b;
        if (!a || !b) {
            types.add(`${a ? 'delete' : 'create'}_${(a ?? b).type}`);
            continue;
        }
        if (a.parent !== b.parent) types.add('reparent');
        if (a.name !== b.name) types.add('rename');
        if (!equal(a.origin, b.origin)) types.add('change_pivot');
        if (!equal(a.rotation, b.rotation)) types.add('rotate');
        if (a.inflate !== b.inflate) types.add('change_inflate');
        if (!equal(a.localDimensions, b.localDimensions)) types.add('resize');
        else if (!equal(a.from, b.from) || !equal(a.to, b.to)) types.add('move');
        if (!equal(a.uv, b.uv)) types.add('change_uv');
    }
    const beforeTextures = new Map((before.model.textures || []).map(texture => [texture.uuid, texture]));
    const afterTextures = new Map((after.model.textures || []).map(texture => [texture.uuid, texture]));
    const textures = [];
    for (const id of new Set([...beforeTextures.keys(), ...afterTextures.keys()])) {
        const a = beforeTextures.get(id);
        const b = afterTextures.get(id);
        if (equal(a, b)) continue;
        const summary = t => t && ({ name: t.name, width: t.width, height: t.height, uv_width: t.uv_width,
            uv_height: t.uv_height, layers: t.layers?.map(layer => layer.name) });
        textures.push({ id, before: summary(a), after: summary(b), pixelsChanged: a?.source !== b?.source });
    }
    if (textures.length) types.add('change_texture');
    if (!equal(before.model.resolution, after.model.resolution)) types.add('texture_resolution');
    return { affected, changes: [...types], textures,
        before: { checkpoint: before.checkpoint, ...before.context, nodes: beforeNodes, resolution: before.model.resolution },
        after: { checkpoint: after.checkpoint, ...after.context, nodes: afterNodes, resolution: after.model.resolution } };
}

function picture(options, view = 'view') {
    const preview = globalThis.Preview?.selected;
    const camera = globalThis.Screencam;
    if (!preview || !camera) throw new Error('模型视口截图不可用。');
    let data;
    const receive = url => { data = url; };
    if (view !== 'view' || options.showGizmos || options.zoom) {
        // MSAA renders to Blockbench's separate MediaPreview, so the user's camera stays in place.
        const result = camera.advancedScreenshot(preview, { anti_aliasing: 'msaa', angle_preset: view,
            resolution: [options.width, options.height], zoom: options.zoom, show_gizmos: options.showGizmos }, receive);
        result?.catch(notify);
    } else {
        camera.screenshotPreview(preview, { width: options.width, height: options.height, crop: false }, receive);
    }
    if (!data?.startsWith('data:image/png;base64,')) throw new Error('Blockbench 未返回 PNG 视口截图。');
    return data.slice(data.indexOf(',') + 1);
}

function capture(active, phase, index, options) {
    const { fs, path } = localData();
    fs.mkdirSync(path.join(active.dir, 'screenshots'), { recursive: true });
    const views = options.views ?? ['view'];
    const files = {};
    for (const view of views) {
        try {
            const file = `screenshots/${phase}_${String(index).padStart(4, '0')}_${view}.png`;
            writeLocalFile(path.join(active.dir, file), picture(options, view), 'base64');
            files[view] = file;
        } catch (error) {
            active.warnings.add(errorText(error));
        }
    }
    return files;
}

function addRow(active, operation, fields = {}) {
    const row = { id: active.operations.length + 1, timestampMs: Date.now() - active.startedAt, operation, ...fields };
    active.operations.push(row);
    return row;
}

function advance(active, row, state, { type, original } = {}) {
    const current = active.path.at(-1)?.after.checkpoint ?? active.initial.checkpoint;
    if (current === state.checkpoint) return;
    if (type === 'undo' && original === active.path.at(-1) && original?.before.checkpoint === state.checkpoint) {
        active.path.pop();
    } else if (type === 'redo' && original?.before.checkpoint === current && original.after.checkpoint === state.checkpoint) {
        active.path.push(original);
    } else {
        active.path.push(row);
    }
}

function recordReplay(active, row, before, after, entry) {
    row.replay = { before: before.hash, after: after.hash };
    row.semantic = { reason: row.kind === 'checkpoint' ? 'unrecorded_model_change' : 'verified_tool_event_missing' };
    try {
        const { program, ...evidence } = buildReplayOperation(before.model, after.model, after.edits, entry);
        Object.assign(row.replay, evidence);
        if (!program) return;
        const file = `replay/${row.id}.json`;
        writeLocalFile(localData().path.join(active.dir, file), JSON.stringify(program));
        Object.assign(row.replay, { method: 'native_delta', file });
    } catch (error) {
        row.replay.reason = 'operation_data_write_failed';
        active.warnings.add(errorText(error));
    }
}

function checkpoint(active, state, reason) {
    if (active.current.checkpoint !== state.checkpoint) {
        const row = addRow(active, 'checkpoint', { kind: 'checkpoint', reason, source: 'snapshot', confidence: 1,
            ...changes(active.current, state) });
        recordReplay(active, row, active.current, state);
        advance(active, row, state);
    }
    active.current = state;
}

function inferredOperation(label, diff, before) {
    const direct = OPERATIONS.get(String(label).toLowerCase());
    if (direct === 'paint_texture' && ['brush_tool', 'fill_tool', 'gradient_tool'].includes(before.context.tool)) {
        return before.context.tool.replace('_tool', '');
    }
    if (direct) return direct;
    if (/\blayer\b/.test(String(label).toLowerCase()) && diff.textures.length) return 'edit_texture_layer';
    return diff.changes.length === 1 ? diff.changes[0] : 'edit';
}

function semanticDetails(event) {
    const { entry, projectId, undoLabel, replayOrigin, ...details } = event;
    const operation = details.operation;
    if (typeof operation === 'string') return { ...details };
    if (operation && typeof operation === 'object') {
        delete details.operation;
        return { ...details, ...operation, operation: operation.operation ?? operation.type ?? operation.name ?? operation.tool };
    }
}

function applySemantic(row, event, exactEntry = false) {
    const details = semanticDetails(event);
    if (typeof details?.operation !== 'string') return;
    row.operation = details.operation;
    row.parameters = clone(details);
    row.source = 'custom_event';
    row.confidence = 1;
    row.semantic = semanticEvidence(row, event, exactEntry);
}

function discardPictures(active, files) {
    const { fs, path } = localData();
    for (const file of Object.values(files || {})) {
        try { fs.unlinkSync(path.join(active.dir, file)); }
        catch (error) { active.warnings.add(errorText(error)); }
    }
}

function abandonPending(active, details) {
    const pending = active.pending;
    if (!pending && !details) return;
    active.pending = undefined;
    if (!pending && active.lastCancel && active.lastCancel.timestampMs >= Date.now() - active.startedAt - 50) {
        active.lastCancel.parameters = clone(details);
        active.lastCancel.source = 'custom_event';
        active.lastCancel.confidence = 1;
        return;
    }
    discardPictures(active, pending?.images);
    active.lastCancel = addRow(active, 'cancel', { kind: 'history', source: details ? 'custom_event' : 'inferred_from_diff',
        confidence: details ? 1 : 0.75, before: pending?.before.context, parameters: clone(details) });
}

function onInit(event) {
    const active = session;
    if (active.pending) abandonPending(active);
    const before = remember(active);
    checkpoint(active, before, '编辑开始前观察到模型状态变化。');
    const index = active.operations.length + 1;
    active.pending = { save: event.save, before, index };
    if (active.options.screenshots === 'before_after' && active.editCount % active.options.every === 0) {
        active.pending.images = capture(active, 'before', index, active.options);
    }
}

function onFinish(event) {
    const active = session;
    const undo = undoSystem();
    const entry = undo?.history?.[undo.index - 1];
    if (entry?.type === 'selection') return;
    const pending = active.pending;
    active.pending = undefined;
    const before = pending?.before ?? active.current;
    const after = remember(active);
    const diff = changes(before, after);
    const label = event.message ?? entry?.action ?? '';
    const operation = inferredOperation(label, diff, before);
    const row = addRow(active, operation, { kind: 'edit', undoLabel: label, remote: Boolean(event.remote) || undefined,
        source: 'inferred_from_diff', confidence: operation === 'edit' ? 0.5 : 0.75, boundary: 'finished_edit', ...diff });
    if (entry && (!pending || entry.before === pending.save)) active.entries.set(entry, row);
    recordReplay(active, row, before, after, !pending || entry?.before === pending.save ? entry : undefined);
    if (pending?.semantic) applySemantic(row, pending.semantic);
    if (active.options.screenshots !== 'off' && active.editCount % active.options.every === 0) {
        row.screenshots = { before: pending?.images, after: capture(active, 'after', row.id, active.options) };
    }
    active.editCount++;
    advance(active, row, after);
    active.current = after;
    active.recentEdit = row;
    queueMicrotask(() => { if (active.recentEdit === row) active.recentEdit = undefined; });
}

function onHistory(type, { entry } = {}) {
    const active = session;
    const original = entry && active.entries.get(entry);
    if (entry?.type === 'selection') {
        if (!active.paused) addRow(active, type, { kind: 'history', selectionOnly: true,
            source: 'native_event', confidence: 1, context: stateContext(), undoLabel: entry.action });
        return;
    }
    if (active.paused && !original) return;
    const after = remember(active);
    const row = addRow(active, type, { kind: 'history', source: 'native_event', confidence: 1,
        duringPause: active.paused || undefined, undoLabel: entry?.action, target: original?.id, ...changes(active.current, after) });
    const change = type === 'undo' && entry ? { type: entry.type, before: entry.post, post: entry.before } : entry;
    recordReplay(active, row, active.current, after, change);
    advance(active, row, after, { type, original });
    active.current = after;
}

function onSemantic(event) {
    const active = session;
    if (event?.projectId && event.projectId !== active.project.uuid) return;
    const row = event?.entry ? active.entries.get(event.entry) : active.recentEdit;
    if (row && (!event.undoLabel || event.undoLabel === row.undoLabel)) applySemantic(row, event, Boolean(event.entry));
    else if (!event?.entry && active.pending) active.pending.semantic = event;
}

function contextEvent(operation, extra, preview) {
    if (session.pending) return;
    const row = { kind: 'context', source: 'native_event', confidence: 1, context: stateContext(preview), ...extra };
    const prev = session.operations.at(-1);
    if (operation === 'camera' && prev?.operation === operation && prev.context.camera?.id === row.context.camera?.id) {
        prev.durationMs = Date.now() - session.startedAt - prev.timestampMs;
        prev.context = row.context;
    } else if (prev?.operation !== operation || !equal(prev.context, row.context) || !equal(prev.parameters, row.parameters)) {
        addRow(session, operation, row);
    }
}

export function installRecording() {
    if (unload) return unload;
    const bb = globalThis.Blockbench;
    function listen(handler, { whilePaused = false } = {}) {
        return event => {
            if (!session || session.closed || session.project !== project() || (session.paused && !whilePaused)) return;
            try { handler(event || {}); }
            catch (error) { session?.warnings.add(errorText(error)); }
            updatePanel();
        };
    }
    const events = {
        init_edit: listen(onInit), finished_edit: listen(onFinish),
        undo: listen(event => onHistory('undo', event), { whilePaused: true }),
        redo: listen(event => onHistory('redo', event), { whilePaused: true }),
        ysm_model_operation: listen(onSemantic), ysm_model_cancelled: listen(event => abandonPending(session, event)),
        update_selection: listen(() => contextEvent('selection')),
        select_mode: listen(() => contextEvent('mode')),
        change_color: listen(({ color, secondary }) => contextEvent('color', { parameters: { color, secondary } })),
        update_camera_position: listen(({ preview }) => contextEvent('camera', undefined, preview)),
        close_project(event) {
            if (session?.project !== event.project) return;
            try { stopRecording(); } catch (error) { notify(error); }
        },
    };
    const tools = Object.values(globalThis.BarItems || {}).filter(item => globalThis.Tool && item instanceof globalThis.Tool);
    const toolSelected = listen(() => contextEvent('tool'));
    const copied = listen(({ condition_met }) => { if (condition_met) contextEvent('copy'); });
    const copyAction = globalThis.BarItems?.copy;
    copyAction?.on('trigger', copied);
    for (const tool of tools) tool.on('select', toolSelected);
    for (const [event, handler] of Object.entries(events)) bb.on(event, handler);
    // Native cancelEdit clears current_save without dispatching a dedicated event in 5.2.
    const timer = setInterval(() => {
        if (session?.pending && session.project === project() && undoSystem()?.current_save !== session.pending.save) {
            abandonPending(session);
            updatePanel();
        }
    }, 150);
    const cancel = () => {
        if (unload !== cancel) return;
        if (session) try { stopRecording(); } catch (error) { notify(error); }
        stopReplayTimer();
        clearInterval(timer);
        for (const [event, handler] of Object.entries(events)) bb.removeListener(event, handler);
        copyAction?.removeListener('trigger', copied);
        for (const tool of tools) tool.removeListener('select', toolSelected);
        panel?.delete();
        panel = undefined;
        unload = undefined;
    };
    return unload = cancel;
}

function requireSession() {
    if (!session || session.closed) throw new Error('当前没有进行中的录制。');
    return session;
}

function requireProject(active) {
    if (active.project !== project()) throw new Error('请切回正在录制的工程。');
    if (undoSystem()?.current_save) throw new Error('请先完成或取消当前编辑。');
    if (active.pending) abandonPending(active);
}

function startRecording({ title, author = '', scenario = '', screenshots = 'off', width = 768, height = 512, every = 1,
    views = ['view'], showGizmos = false, zoom } = {}) {
    if (!unload) throw new Error('建模录制监听器尚未安装。');
    if (session) throw new Error('请先保存当前录制。');
    const current = project();
    if (!current) throw new Error('请先打开一个模型工程。');
    if (undoSystem()?.current_save) throw new Error('请先完成或取消当前编辑。');
    localData();
    const active = { id: makeId(), project: current, startedAt: Date.now(), title: title?.trim() || current.name || '建模教学录制',
        author, scenario, version: globalThis.Blockbench.version, editCount: 0, checksum: modelChecksums(),
        options: { screenshots, width, height, every, views, showGizmos, zoom }, snapshots: new Map(),
        warnings: new Set(), entries: new WeakMap(), operations: [], path: [] };
    const { fs, path } = localData();
    active.dir = recordingDir(active.id);
    fs.mkdirSync(path.join(active.dir, 'checkpoints'), { recursive: true });
    fs.mkdirSync(path.join(active.dir, 'replay'));
    active.current = active.initial = remember(active);
    session = active;
    return { id: active.id, state: 'recording', ...active.initial.context };
}

function pauseRecording(paused) {
    const active = requireSession();
    requireProject(active);
    if (Boolean(active.paused) === paused) return { id: active.id, state: paused ? 'paused' : 'recording' };
    if (!paused) checkpoint(active, remember(active), '录制暂停期间发生变化，恢复时记录了状态。');
    active.paused = paused;
    addRow(active, paused ? 'pause' : 'resume', { kind: 'context', source: 'author', confidence: 1 });
    return { id: active.id, state: paused ? 'paused' : 'recording' };
}

function markRecording({ text = '', type = 'note', screenshot = false, views, showGizmos, zoom, attachToStep = true } = {}) {
    const active = requireSession();
    requireProject(active);
    if (!text.trim() && !screenshot) throw new Error('请输入原始说明或截取一张图。');
    const step = attachToStep ? active.path.at(-1)?.id : undefined;
    const marker = addRow(active, 'annotation', { kind: 'annotation', source: 'author_annotation', confidence: 1,
        annotationType: type, text, step, context: stateContext() });
    if (screenshot) marker.screenshots = { current: capture(active, 'mark', marker.id, {
        ...active.options, views: views ?? active.options.views, showGizmos: showGizmos ?? active.options.showGizmos,
        zoom: zoom ?? active.options.zoom,
    }) };
    return marker;
}

function initialStructure(state) {
    return { counts: { cubes: Object.values(state.nodes).filter(node => node.type === 'cube').length,
        groups: (state.model.groups || []).length, textures: (state.model.textures || []).length }, nodes: state.nodes };
}

function imagesFor(screenshots) {
    return Object.values(screenshots || {}).flatMap(views => Object.values(views || {}));
}

function markdown(manifest, steps, annotations) {
    // Indented blocks preserve original line breaks and do not interpret the author's text as Markdown.
    const quote = text => text.split(/\r?\n/).map(line => `    ${line}`).join('\n');
    const thumbnail = file => `![${file.split('/').at(-1)}](${file})`;
    const notes = annotation => [`**${MARKS[annotation.annotationType] || MARKS.note}**`, '',
        ...(annotation.text ? [quote(annotation.text), ''] : []), ...imagesFor(annotation.screenshots).map(thumbnail), ''];
    const lines = [`# ${manifest.title.replace(/[\r\n]/g, ' ')}`, '', '## 适用场景', '',
        manifest.scenario || '作者未填写。', '', '## 初始几何结构', '',
        `${manifest.initial.counts.cubes} 个方块，${manifest.initial.counts.groups} 个骨骼，${manifest.initial.counts.textures} 张贴图。`,
        '', '[初始模型](initial.bbmodel)', ''];
    for (const step of steps) {
        lines.push(`## 第 ${step.step} 步：${String(step.undoLabel || step.operation).replace(/[\r\n]/g, ' ')}`, '',
            `操作 ${step.operation}，来源 ${step.source}，置信度 ${step.confidence}。`, '');
        if (step.reason) lines.push(step.reason, '');
        if (step.semantic?.method) lines.push('可尝试重新执行已记录的工具参数。', '');
        else if (step.semantic?.reason) lines.push(`工具参数回放受限（${step.semantic.reason}）。`, '');
        if (step.replay?.method) lines.push('有原生 Undo 编辑数据可独立回放。', '');
        if (step.changes.length) lines.push(`变化 ${step.changes.join('、')}。`, '');
        for (const [id, after] of Object.entries(step.after.nodes)) {
            const before = step.before.nodes[id];
            lines.push(`- ${after.name} (${id})，枢轴 ${JSON.stringify(after.worldPivot ?? after.origin)}，旋转 ${JSON.stringify(before?.rotation ?? null)} → ${JSON.stringify(after.rotation ?? null)}，尺寸 ${JSON.stringify(before?.localDimensions ?? null)} → ${JSON.stringify(after.localDimensions ?? null)}`);
        }
        if (step.parameters) lines.push('', '```json', JSON.stringify(step.parameters, null, 2), '```');
        lines.push('', ...imagesFor(step.screenshots).map(thumbnail), '');
        for (const annotation of annotations.filter(item => item.step === step.id && item.annotationType !== 'mistake')) lines.push(...notes(annotation));
    }
    lines.push('## 最终效果', '', '[最终模型](final.bbmodel)', '', ...imagesFor({ after: steps.at(-1)?.screenshots?.after }).map(thumbnail), '', '## 作者说明', '');
    if (manifest.author) lines.push(manifest.author, '');
    for (const annotation of annotations.filter(item => item.step == null && item.annotationType !== 'mistake')) lines.push(...notes(annotation));
    const effectiveIds = new Set(steps.map(step => step.id));
    const inactiveNotes = annotations.filter(item => item.step != null && !effectiveIds.has(item.step) && item.annotationType !== 'mistake');
    if (inactiveNotes.length) lines.push('### 未进入最终路径的步骤说明', '', ...inactiveNotes.flatMap(notes));
    lines.push('## 常见错误', '');
    for (const annotation of annotations.filter(item => item.annotationType === 'mistake')) lines.push(...notes(annotation));
    lines.push('## 可复现操作数据', '', '[最终有效步骤](steps.json) · [完整操作历史](operations.jsonl) · [原始教学标记](annotations.json)', '');
    return lines.join('\n');
}

function finishSession(active) {
    if (active.closed) return;
    if (project() === active.project && !undoSystem()?.current_save) {
        if (active.pending) abandonPending(active);
        checkpoint(active, remember(active), '结束录制时观察到模型状态变化。');
    } else if (active.pending) {
        discardPictures(active, active.pending.images);
        active.pending = undefined;
        active.warnings.add('最后一个未完成的事务未进入录制，最终模型为最近一次记录的检查点。');
    } else if (project() !== active.project) {
        active.warnings.add('录制工程未选中，最终模型取最近一次记录的检查点。');
    }
    active.closed = Date.now();
}

function stopRecording() {
    if (!session) throw new Error('当前没有可保存的录制。');
    const active = session;
    finishSession(active);
    const { path } = localData();
    const dir = active.dir;
    const steps = active.path.map((row, index) => ({ ...row, step: index + 1 }));
    const annotations = active.operations.filter(row => row.kind === 'annotation');
    const manifest = { schemaVersion: VERSION, id: active.id, title: active.title, author: active.author, scenario: active.scenario,
        projectId: active.project.uuid, blockbenchVersion: active.version, format: active.initial.model.meta?.model_format,
        startedAt: new Date(active.startedAt).toISOString(), finishedAt: new Date(active.closed).toISOString(),
        durationMs: active.closed - active.startedAt, stepCount: steps.length, operationCount: active.operations.length,
        annotationCount: annotations.length, initial: { ...initialStructure(active.initial), checksum: active.initial.hash },
        checkpointCount: active.snapshots.size, warnings: [...active.warnings] };
    writeLocalFile(path.join(dir, 'final.bbmodel'), JSON.stringify(active.current.model));
    writeLocalFile(path.join(dir, 'operations.jsonl'), active.operations.map(row => JSON.stringify(row)).join('\n') + '\n');
    writeLocalFile(path.join(dir, 'steps.json'), JSON.stringify(steps, null, 2));
    writeLocalFile(path.join(dir, 'annotations.json'), JSON.stringify(annotations, null, 2));
    writeLocalFile(path.join(dir, 'tutorial.md'), markdown(manifest, steps, annotations));
    writeLocalFile(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    session = undefined;
    return { ...manifest, initial: manifest.initial.counts, directory: dir };
}

function readRecordFile(id, file) {
    return localData().fs.readFileSync(localData().path.join(recordingDir(id), file), 'utf8');
}

export function recordingImage(id, file) {
    if (!/^screenshots\/(?:before|after|mark)_\d+_(?:view|north|south|east|west|top|bottom)\.png$/.test(file ?? '')) {
        throw new Error('截图路径无效。');
    }
    const data = localData().fs.readFileSync(localData().path.join(recordingDir(id), file), 'base64');
    return { type: 'image', data, mimeType: 'image/png' };
}

export function readRecording(id, { operations = false } = {}) {
    const manifest = JSON.parse(readRecordFile(id, 'manifest.json'));
    if (![1, VERSION].includes(manifest.schemaVersion)) throw new Error(`不支持的录制数据版本 ${manifest.schemaVersion}。`);
    const result = { manifest, steps: JSON.parse(readRecordFile(id, 'steps.json')),
        annotations: JSON.parse(readRecordFile(id, 'annotations.json')) };
    if (operations) result.operations = readRecordFile(id, 'operations.jsonl').split('\n').filter(Boolean).map(line => JSON.parse(line));
    return result;
}

export function readRecordingCheckpoint(id, file) {
    return readCheckpoint(name => readRecordFile(id, name), file);
}

function readReplayProgram(id, file) {
    if (!/^replay\/[1-9]\d*\.json$/.test(file)) throw new Error('录制操作数据路径无效。');
    return JSON.parse(readRecordFile(id, file));
}

export function reconstructRecording({ id, step }) {
    const { steps } = readRecording(id);
    const target = step ?? steps.length;
    validateReplayStep(target, steps.length);
    const result = rebuildModel(readRecordingCheckpoint(id, 'initial.bbmodel'), steps.slice(0, target),
        file => readReplayProgram(id, file));
    return { id, step: target, mode: 'model_edits', status: result.model ? 'complete' : 'incomplete', ...result };
}

function listRecordings({ offset = 0, limit = 30 } = {}) {
    const { root, fs, path } = localData();
    const dir = path.join(root, 'recordings');
    if (!fs.existsSync(dir)) return { total: 0, recordings: [] };
    const recordings = fs.readdirSync(dir, { withFileTypes: true }).filter(item => item.isDirectory())
        .flatMap(({ name }) => {
            if (!fs.existsSync(path.join(dir, name, 'manifest.json'))) return [];
            const manifest = JSON.parse(readRecordFile(name, 'manifest.json'));
            return [{ ...manifest, initial: manifest.initial.counts }];
        }).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    return { total: recordings.length, offset, recordings: recordings.slice(offset, offset + limit) };
}

function getRecording({ id, step, offset = 0, limit = 30, operations = false, screenshot = false }) {
    const record = readRecording(id, { operations });
    if (step !== undefined) {
        const item = record.steps[step - 1];
        if (!item) throw new Error(`录制没有第 ${step} 步。`);
        const result = { id, step: item, annotations: record.annotations.filter(row => row.step === item.id) };
        if (!screenshot) return result;
        return { content: [{ type: 'text', text: JSON.stringify(result) },
            ...imagesFor(item.screenshots).slice(0, 12).map(file => recordingImage(id, file))] };
    }
    const { manifest, steps, annotations } = record;
    return { manifest: { ...manifest, initial: manifest.initial.counts }, offset, steps: steps.slice(offset, offset + limit),
        annotations: annotations.slice(offset, offset + limit), operations: record.operations?.slice(offset, offset + limit) };
}

function stopReplayTimer() {
    clearTimeout(replayTimer);
    replayTimer = undefined;
}

async function openReplayProject(model, manifest, index) {
    const format = globalThis.Formats?.[model.meta?.model_format];
    const source = project();
    const codec = globalThis.Codecs?.project;
    if (!format || !codec?.parse || !globalThis.setupProject) throw new Error(`无法回放模型格式 ${model.meta?.model_format}。`);
    if (source?.locked || undoSystem()?.current_save) throw new Error('当前工程有未结束的编辑，暂时无法切换回放。');
    if (globalThis.Blockbench.isOlderThan?.(manifest.blockbenchVersion)) {
        throw new Error(`录制来自较新版本 Blockbench ${manifest.blockbenchVersion}，请升级后回放。`);
    }
    const missingTextures = (model.textures || []).filter(texture => !texture.source?.startsWith('data:'));
    if (missingTextures.length) throw new Error(`检查点缺少嵌入贴图 ${missingTextures.map(texture => texture.name).join('、')}。`);
    delete model.editor_state;
    delete model.history;
    let target;
    try {
        globalThis.setupProject(format);
        target = project();
        if (!target || target === source) throw new Error('Blockbench 未切换到独立的回放工程。');
        codec.parse(model, '');
        const loaded = new Set([...(target.elements || []), ...(target.groups || [])].map(node => node.uuid));
        if ([...(model.elements || []), ...(model.groups || [])].some(node => !loaded.has(node.uuid))) {
            throw new Error('Blockbench 未复现检查点中的全部模型元素或骨骼。');
        }
        return target;
    } catch (error) {
        if (target && target !== source) await closeReplayProject(target, source).catch(notify);
        throw new Error(`回放第 ${index} 步失败：${errorText(error)}`);
    }
}

async function closeReplayProject(target, source) {
    const restore = project() === target || !project();
    try { await target.close(true); }
    finally {
        if (restore && (!globalThis.ModelProject?.all || globalThis.ModelProject.all.includes(source))) source?.select();
    }
}

function validateReplayStep(index, count) {
    if (!Number.isInteger(index) || index < 0 || index > count) throw new Error(`回放步数应在 0 至 ${count} 之间。`);
}

async function replayFromInitial(id, manifest, steps, mode) {
    const evidence = { initial: 'initial.bbmodel', completedSteps: 0, steps: [] };
    const source = project();
    let target;
    try {
        const model = readRecordingCheckpoint(id, evidence.initial);
        target = await openReplayProject(model, manifest, 0);
        const checksum = modelChecksums();
        const initial = manifest.initial.checksum ?? checksum(model);
        let actual = checksum(compileModel());
        if (actual !== initial) {
            evidence.failure = { step: 0, reason: 'initial_state_mismatch', expected: initial, actual };
        }
        for (const row of steps) {
            if (evidence.failure) break;
            const step = stepEvidence(row);
            const capability = mode === 'semantic' ? row.semantic : row.replay;
            const method = mode === 'semantic' ? 'tool_parameters' : 'native_delta';
            if (capability?.method !== method) {
                const { reason, missing, fields } = capability ?? {};
                evidence.failure = { ...step, reason: reason ?? 'legacy_snapshot_only', missing, fields };
                break;
            }
            if (actual !== row.replay?.before) {
                evidence.failure = { ...step, reason: 'operation_base_mismatch', expected: row.replay?.before, actual };
                break;
            }
            try {
                if (mode === 'semantic') runSemanticOperation(row);
                else {
                    const program = readReplayProgram(id, capability.file);
                    const undo = undoSystem();
                    if (typeof undo?.loadSave !== 'function') throw new Error('Blockbench 当前版本缺少原生 Undo 加载接口。');
                    undo.loadSave(program.after, program.before, 'session');
                }
                if (project() !== target) throw new Error('回放过程中切换了工程。');
                actual = checksum(compileModel());
            } catch (error) {
                evidence.failure = { ...step, reason: 'operation_execution_failed', code: error.code, message: errorText(error) };
                break;
            }
            if (actual !== row.replay.after) {
                evidence.failure = { ...step, reason: 'operation_result_mismatch', expected: row.replay.after, actual };
                break;
            }
            evidence.steps.push({ ...step, status: 'verified', method, checksum: actual });
            evidence.completedSteps++;
        }
    } catch (error) {
        evidence.failure = { step: 0, reason: 'initial_load_failed', code: error.code, message: errorText(error) };
    }
    if (evidence.failure && target) {
        try { await closeReplayProject(target, source); }
        catch (error) { evidence.cleanupError = errorText(error); }
    }
    return { target: evidence.failure ? undefined : target, evidence };
}

export async function replayRecording({ id, step, action = 'seek', speed = 1, mode = 'snapshot', fallback = 'none' }) {
    if (!['snapshot', 'semantic', 'native_delta'].includes(mode)) throw new Error('回放模式无效。');
    if (!['none', 'snapshot'].includes(fallback)) throw new Error('回放回退模式无效。');
    if (action === 'pause') {
        if (replay?.id === id) stopReplayTimer();
        return { id, step: replay?.id === id ? replay.index : undefined, mode: replay?.id === id ? replay.mode : mode, playing: false };
    }
    if (replayBusy) throw new Error('回放正在切换工程。');
    stopReplayTimer();
    replayBusy = true;
    try {
        const record = readRecording(id);
        const { manifest, steps } = record;
        const previous = replay?.id === id ? replay.index : 0;
        const index = step ?? (action === 'next' ? Math.min(previous + 1, steps.length)
            : action === 'previous' ? Math.max(previous - 1, 0) : action === 'play' && previous < steps.length ? previous : 0);
        validateReplayStep(index, steps.length);
        const row = steps[index - 1];
        const clip = index === 0 ? 'initial.bbmodel' : row.after.checkpoint;
        const annotations = record.annotations.filter(item => row ? item.step === row.id : item.step == null);
        const result = { id, step: index, stepCount: steps.length, requestedMode: mode, operation: row, annotations };
        const previousProject = replay?.project;
        let target;
        let actualMode = mode;
        let status = 'complete';
        let evidence;
        if (mode !== 'snapshot') {
            ({ target, evidence } = await replayFromInitial(id, manifest, steps.slice(0, index), mode));
            if (!target) {
                if (fallback === 'none' || evidence.cleanupError) return { ...result, mode, status: 'incomplete', evidence, playing: false };
                actualMode = 'snapshot';
                status = 'fallback';
            }
        }
        if (!target) {
            try {
                target = await openReplayProject(readRecordingCheckpoint(id, clip), manifest, index);
                evidence = { ...evidence, snapshot: clip };
            } catch (error) {
                if (status !== 'fallback') throw error;
                return { ...result, mode, status: 'incomplete', playing: false,
                    evidence: { ...evidence, snapshotFailure: { checkpoint: clip, message: errorText(error) } } };
            }
        }
        target.name = `教学回放 · ${manifest.title} · ${index}`;
        target.saved = true;
        replay = { id, index, project: target, operation: row, annotations, status, mode: actualMode, evidence };
        updatePanel();
        if (previousProject && previousProject !== target && previousProject.saved && globalThis.ModelProject?.all?.includes(previousProject)) {
            await previousProject.close(true);
        }
        const playing = action === 'play' && index < steps.length;
        if (playing) {
            replayTimer = setTimeout(() => {
                if (project() === target) void replayRecording({ id, step: index + 1, action: 'play', speed, mode, fallback }).catch(notify);
            }, Math.round(1000 / speed));
        }
        return { ...result, projectId: target.uuid, playing, mode: actualMode, status, evidence };
    } finally {
        replayBusy = false;
    }
}

function exportRecording({ id, format = 'markdown', includeFiles = false }) {
    const { fs, path } = localData();
    const directory = recordingDir(id);
    const record = readRecording(id, { operations: format === 'json' });
    if (format === 'markdown') return { id, directory, file: path.join(directory, 'tutorial.md'), markdown: readRecordFile(id, 'tutorial.md') };
    if (format === 'json' && includeFiles) {
        Object.assign(record, { snapshots: {}, screenshots: {} });
        if (record.manifest.schemaVersion >= 2) Object.assign(record, { checkpointDeltas: {}, replayPrograms: {} });
        const files = ['initial.bbmodel', 'final.bbmodel', ...fs.readdirSync(path.join(directory, 'checkpoints'))
            .filter(file => /^\d+\.(?:bbmodel|json)$/.test(file)).map(file => `checkpoints/${file}`)];
        for (const row of record.operations) {
            for (const file of imagesFor(row.screenshots)) record.screenshots[file] = recordingImage(id, file).data;
            if (row.replay?.file && record.replayPrograms) record.replayPrograms[row.replay.file] = readReplayProgram(id, row.replay.file);
        }
        for (const file of files) {
            const collection = file.endsWith('.json') ? record.checkpointDeltas : record.snapshots;
            if (collection) collection[file] = JSON.parse(readRecordFile(id, file));
        }
    }
    return { id, directory, ...(format === 'json' ? { data: record } : {}), files: {
        manifest: 'manifest.json', initial: 'initial.bbmodel', final: 'final.bbmodel', operations: 'operations.jsonl',
        steps: 'steps.json', annotations: 'annotations.json', tutorial: 'tutorial.md', checkpoints: 'checkpoints/', screenshots: 'screenshots/',
        ...(record.manifest.schemaVersion >= 2 ? { replay: 'replay/' } : {}),
    } };
}

export function recordingTools(z) {
    const id = z.string().min(1);
    const page = { offset: z.number().int().min(0).optional(), limit: z.number().int().min(1).max(100).optional() };
    const views = z.array(z.enum(VIEWS)).min(1).max(7).optional();
    const positiveStep = z.number().int().min(1).optional();
    const tool = (name, description, schema, execute) => ({ name: `modeling_record_${name}`, description, parameters: z.object(schema), execute });
    return [
        tool('start', '开始录制当前工程的建模事务，数据存入本地。', { title: z.string().optional(), author: z.string().optional(), scenario: z.string().optional(),
            screenshots: z.enum(['off', 'after', 'before_after']).optional(), width: z.number().int().min(64).max(1920).optional(),
            height: z.number().int().min(64).max(1920).optional(), every: z.number().int().min(1).max(100).optional(),
            views, showGizmos: z.boolean().optional(), zoom: z.number().min(1).max(400).optional() }, startRecording),
        tool('pause', '暂停当前建模录制。', {}, () => pauseRecording(true)),
        tool('resume', '恢复当前建模录制。', {}, () => pauseRecording(false)),
        tool('mark', '保存原始教学说明，按需附上当前模型视口截图。', { text: z.string().optional(), type: z.enum(Object.keys(MARKS)).optional(),
            screenshot: z.boolean().optional(), views, showGizmos: z.boolean().optional(), zoom: z.number().min(1).max(400).optional(),
            attachToStep: z.boolean().optional() }, markRecording),
        tool('stop', '保存初始和最终模型、原始操作、最终路径、标注与 Markdown。', {}, stopRecording),
        tool('list', '列出本地教学录制。', page, listRecordings),
        tool('get', '查看有效步骤、作者标注或原始事务。指定步骤时可返回截图。', { id, step: positiveStep, ...page,
            operations: z.boolean().optional(), screenshot: z.boolean().optional() }, getRecording),
        tool('replay', '在独立工程回放。snapshot 恢复检查点，semantic 重跑工具参数，native_delta 应用原生 Undo 编辑。步骤 0 为初始模型。', { id, step: z.number().int().min(0).optional(),
            action: z.enum(['seek', 'next', 'previous', 'play', 'pause']).optional(), speed: z.number().min(0.1).max(8).optional(),
            mode: z.enum(['snapshot', 'semantic', 'native_delta']).optional(), fallback: z.enum(['none', 'snapshot']).optional() }, replayRecording),
        tool('export', '读取本地教学目录、机器可读数据或 Markdown 教程。includeFiles 可将录制附件随 JSON 返回。', { id,
            format: z.enum(['directory', 'json', 'markdown']).optional(), includeFiles: z.boolean().optional() }, exportRecording),
    ];
}

function updatePanel() {
    panel?.refresh?.();
}

export function showRecordingPanel() {
    if (panel) {
        if (panel.slot === 'hidden') panel.moveTo('float');
        panel.moveToFront();
        panel.refresh();
        return panel;
    }
    const node = document.createElement('div');
    node.style.padding = '8px';
    node.style.overflow = 'auto';
    const make = (tag, text, parent = node) => {
        const element = document.createElement(tag);
        if (text) element.textContent = text;
        parent.append(element);
        return element;
    };
    const status = make('p');
    const storageControls = make('div');
    const title = make('input');
    title.placeholder = '录制标题';
    const auto = make('select');
    for (const [value, label] of [['off', '自动截图关闭'], ['after', '每步操作后截图'], ['before_after', '每步前后截图']]) {
        make('option', label, auto).value = value;
    }
    const recordButtons = make('div');
    const markers = make('div');
    const kind = make('select', undefined, markers);
    for (const [value, label] of Object.entries(MARKS)) make('option', label, kind).value = value;
    kind.value = 'note';
    const note = make('textarea', undefined, markers);
    note.placeholder = '输入原始教学说明';
    const library = make('div');
    const saved = make('select', undefined, library);
    const steps = make('select', undefined, library);
    const mode = make('select', undefined, library);
    mode.title = '回放模式';
    for (const [value, label] of [['snapshot', '快照回放'], ['semantic', '工具参数回放'], ['native_delta', '原生 Undo 编辑回放']]) {
        make('option', label, mode).value = value;
    }
    const speed = make('input', undefined, library);
    speed.type = 'number'; speed.min = '0.1'; speed.max = '8'; speed.step = '0.1'; speed.value = '1'; speed.title = '播放速度';
    const details = make('pre', undefined, library);
    details.style.whiteSpace = 'pre-wrap';
    const live = make('ol');
    let lastShown;
    let lastReplay;
    const button = (label, fn, parent, control = true) => {
        const element = make('button', label, parent);
        element.type = 'button';
        element.addEventListener('click', async () => {
            if (control) element.disabled = true;
            try { await fn(); updatePanel(); }
            catch (error) { notify(error); }
            finally { if (control) element.disabled = false; }
        });
        return element;
    };
    button('授权本地存储', () => ensureRecordingStorage({ interactive: true }), storageControls);
    const refreshSteps = () => {
        lastReplay = undefined;
        steps.replaceChildren();
        details.textContent = '';
        if (!saved.value) return;
        const record = readRecording(saved.value);
        make('option', '初始模型', steps).value = '0';
        for (const row of record.steps) make('option', `${row.step} · ${row.undoLabel || row.operation}`, steps).value = String(row.step);
    };
    const refreshLibrary = () => {
        const value = saved.value;
        saved.replaceChildren();
        for (const rec of listRecordings().recordings) make('option', rec.title, saved).value = rec.id;
        if ([...saved.options].some(option => option.value === value)) saved.value = value;
        refreshSteps();
    };
    const play = async (action, step) => {
        const result = await replayRecording({ id: saved.value, action, step, mode: mode.value,
            speed: Math.min(8, Math.max(0.1, Number(speed.value) || 1)) });
        if (result.status === 'incomplete') details.textContent = JSON.stringify(result.evidence.failure, null, 2);
    };
    saved.addEventListener('change', refreshSteps);
    const start = button('开始录制', () => startRecording({ title: title.value, screenshots: auto.value }), recordButtons);
    const pause = button('暂停录制', () => pauseRecording(true), recordButtons);
    const resume = button('继续录制', () => pauseRecording(false), recordButtons);
    const stop = button('结束录制', () => { stopRecording(); refreshLibrary(); }, recordButtons);
    button('添加教学标记', () => { markRecording({ type: kind.value, text: note.value }); note.value = ''; }, markers);
    button('截取当前步骤', () => { markRecording({ type: kind.value, text: note.value, screenshot: true }); note.value = ''; }, markers);
    button('读取本地录制', refreshLibrary, library);
    button('跳转', () => play('seek', Number(steps.value)), library);
    button('上一步', () => play('previous'), library);
    button('下一步', () => play('next'), library);
    button('自动播放', () => play('play', Number(steps.value)), library);
    button('暂停播放', () => play('pause'), library);
    button('导出教学数据', () => {
        const { data } = exportRecording({ id: saved.value, format: 'json', includeFiles: true });
        Blockbench.export({ type: '建模教学数据', extensions: ['json'], name: saved.value, content: JSON.stringify(data) });
    }, library);
    button('导出 Markdown', () => {
        const result = exportRecording({ id: saved.value });
        // Relative screenshot and model links resolve against the recording directory.
        Blockbench.export({ type: 'Markdown 教程', extensions: ['md'], name: 'tutorial', startpath: result.file, content: result.markdown });
    }, library);
    panel = new globalThis.Panel('ysm_modeling_recording', { name: '建模教学录制', icon: 'fiber_manual_record',
        default_position: { slot: 'float', float_position: [120, 80], float_size: [370, 450] }, resizable: true });
    panel.node.append(node);
    panel.refresh = () => {
        const active = session;
        storageControls.hidden = Boolean(storage);
        status.textContent = active ? `${active.closed ? '待保存' : active.paused ? '已暂停' : '录制中'} · ${active.title} · ${active.path.length} 步` : '当前没有进行中的录制';
        start.hidden = Boolean(active);
        pause.hidden = !active || active.paused || active.closed;
        resume.hidden = !active?.paused || active.closed;
        stop.hidden = !active;
        markers.hidden = !active || active.closed;
        if (replay && replay !== lastReplay && saved.value === replay.id) {
            lastReplay = replay;
            steps.value = String(replay.index);
            const row = replay.operation;
            details.textContent = [replay.mode, row?.undoLabel || row?.operation,
                row && JSON.stringify(row.parameters || { changes: row.changes, affected: row.affected }, null, 2),
                ...replay.annotations.map(item => item.text)].filter(Boolean).join('\n');
        }
        const rows = active?.path;
        const key = rows?.slice(-20).map(row => `${row.id}:${row.operation}`).join(',');
        if (lastShown !== key) {
            lastShown = key;
            live.replaceChildren();
            for (const row of rows?.slice(-20) || []) make('li', row.undoLabel || row.operation, live);
        }
    };
    if (panel.slot === 'hidden') panel.moveTo('float');
    panel.refresh();
    return panel;
}
