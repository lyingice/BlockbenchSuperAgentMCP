import { z } from 'zod';
import { applyModelEdits, modelChecksums } from './recording-compact.js';
import { modelingPreparers, modelingTools } from './modeling.js';
import { runTransaction } from './transaction.js';

const semanticTypes = new Set(['resize_from_anchor', 'adaptive_vertex_extrude', 'create_bent_cube_chain']);
const schemas = new Map(modelingTools(z).filter(tool => semanticTypes.has(tool.name)).map(tool => [tool.name, tool.parameters]));

export function semanticEvidence(row, event, exactEntry) {
    if (event.replayOrigin !== 'ysm_modeling' || !exactEntry) return { reason: 'verified_tool_event_missing' };
    const schema = schemas.get(row.operation);
    if (!schema) return { reason: 'unsupported_semantic_operation' };
    const parsed = schema.safeParse(row.parameters);
    if (!parsed.success) return { reason: 'invalid_semantic_parameters', fields: parsed.error.issues.map(issue => issue.path.join('.')) };
    const { id, source, projectId, expectedRevision, ...args } = parsed.data;
    const selected = row.before.selected || [];
    const target = source || id || (selected.length === 1 && selected[0]);
    if (!target) return { reason: 'semantic_source_missing' };
    const created = Object.keys(row.after.nodes).filter(uuid => !owns(row.before.nodes, uuid));
    const expected = row.operation === 'resize_from_anchor' ? 0 : row.operation === 'adaptive_vertex_extrude' ? 1 : args.segments.length;
    if (created.length !== expected || created.some(uuid => row.after.nodes[uuid].type !== 'cube')) {
        return { reason: 'semantic_created_ids_incomplete', expected, created };
    }
    return { method: 'tool_parameters', args: { ...args, source: target }, created };
}

export function runSemanticOperation(row) {
    const schema = schemas.get(row.operation);
    if (!schema || row.semantic?.method !== 'tool_parameters') throw new Error('缺少受支持的建模参数。');
    const { projectId, expectedRevision, ...args } = schema.parse(row.semantic.args);
    const { apply, ...scope } = modelingPreparers[row.operation](args);
    const created = row.semantic.created;
    let index = 0;
    return runTransaction(row.undoLabel || row.operation, scope, tx => {
        const result = apply({ ...tx, createCube(spec, parent) {
            const uuid = created[index++];
            if (!uuid || globalThis.Cube.all.some(cube => cube.uuid === uuid) || globalThis.Group.all.some(group => group.uuid === uuid)) {
                throw new Error('录制中创建的方块 UUID 缺失或重复。');
            }
            const cube = spec instanceof globalThis.Cube ? spec : new globalThis.Cube(spec, uuid);
            if (cube.uuid !== uuid) cube.uuid = uuid;
            return tx.createCube(cube, parent);
        } });
        if (index !== created.length) throw new Error('实际创建数量与录制不一致。');
        return result;
    });
}

const fields = { elements: 'elements', groups: 'groups', outliner: 'outliner', resolution: 'uv_mode', meta: 'uv_mode' };
const nativeFields = [...new Set(Object.values(fields))];
const owns = (object, key) => Object.hasOwn(object, key);
const isObject = value => Boolean(value) && !Array.isArray(value) && typeof value === 'object';
const nodeId = value => typeof value?.uuid === 'string' && value.uuid;
const clone = value => JSON.parse(JSON.stringify(value));

function supplied(save, field) {
    return field === 'outliner' || field === 'groups' ? Array.isArray(save[field]) : isObject(save[field]);
}

function affectedIds(before, after, key) {
    if (!Array.isArray(before[key]) || !Array.isArray(after[key]) ||
        !before[key].every(nodeId) || !after[key].every(nodeId)) return;
    const previous = new Map(before[key].map(node => [node.uuid, node]));
    const current = new Map(after[key].map(node => [node.uuid, node]));
    if (previous.size !== before[key].length || current.size !== after[key].length) return;
    return { before: [...previous.keys()].filter(id => previous.get(id) !== current.get(id)),
        after: [...current.keys()].filter(id => previous.get(id) !== current.get(id)) };
}

export function buildReplayOperation(before, after, edits, entry) {
    if (!edits.length) return { reason: 'no_model_change' };
    if (entry?.type !== 'edit' || !isObject(entry.before) || !isObject(entry.post)) return { reason: 'native_undo_missing' };
    const keys = [...new Set(edits.map(edit => edit.path[0]))];
    const unsupported = edits.filter(({ path }) => !owns(fields, path[0]) || (path[0] === 'meta' && path[1] !== 'box_uv'));
    if (unsupported.length) return { reason: 'unsupported_model_fields', fields: [...new Set(unsupported.map(({ path }) =>
        path.filter(key => typeof key === 'string').join('.')))] };
    const missing = [];
    const affected = new Map();
    for (const key of new Set(keys.map(key => fields[key]))) {
        if (!supplied(entry.before, key) || !supplied(entry.post, key)) {
            missing.push({ aspect: key });
            continue;
        }
        if (key !== 'elements' && key !== 'groups') continue;
        const ids = affectedIds(before, after, key);
        if (!ids) {
            missing.push({ aspect: key });
            continue;
        }
        affected.set(key, new Set([...ids.before, ...ids.after]));
        for (const [phase, save] of [['before', entry.before], ['after', entry.post]]) {
            const recorded = key === 'groups' ? new Set(save[key].map(nodeId)) : new Set(Object.keys(save[key]));
            const absent = ids[phase].filter(id => !recorded.has(id));
            if (absent.length) missing.push({ aspect: key, phase, ids: absent });
        }
    }
    if (missing.length) return { reason: 'native_undo_scope_incomplete', missing };
    // Keep only touched records from native Undo. Batch entries may track the entire project.
    const aspects = nativeFields.filter(field => keys.some(key => fields[key] === field));
    function data(save) {
        const result = {};
        for (const key of aspects) {
            const ids = affected.get(key);
            if (!ids) result[key] = save[key];
            else if (key === 'groups') result.groups = save.groups.filter(node => ids.has(node.uuid));
            else result.elements = Object.fromEntries(Object.entries(save.elements).filter(([uuid]) => ids.has(uuid)));
        }
        return clone(result);
    }
    return { program: { before: data(entry.before), after: data(entry.post), edits } };
}

export function stepEvidence(row) {
    return { step: row.step, operationId: row.id, operation: row.operation, source: row.source };
}

export function rebuildModel(initial, steps, readProgram) {
    const checksum = modelChecksums();
    let model = initial;
    const evidence = [];
    for (const row of steps) {
        const step = stepEvidence(row);
        if (!row.replay?.file) {
            evidence.push({ ...step, status: 'unavailable', ...(row.replay || { reason: 'legacy_snapshot_only' }) });
            break;
        }
        const before = checksum(model);
        if (before !== row.replay.before) {
            evidence.push({ ...step, status: 'unavailable', reason: 'operation_base_mismatch', expected: row.replay.before, actual: before });
            break;
        }
        try {
            const program = readProgram(row.replay.file);
            const next = applyModelEdits(model, program.edits);
            const actual = checksum(next);
            if (actual !== row.replay.after) {
                evidence.push({ ...step, status: 'unavailable', reason: 'operation_result_mismatch', expected: row.replay.after, actual });
                break;
            }
            model = next;
            evidence.push({ ...step, status: 'rebuilt', method: 'recorded_model_edits' });
        } catch (error) {
            evidence.push({ ...step, status: 'unavailable', reason: 'operation_data_invalid', message: error.message });
            break;
        }
    }
    const completedSteps = evidence.filter(step => step.status === 'rebuilt').length;
    return { ...(completedSteps === steps.length ? { model } : {}), completedSteps, evidence };
}
