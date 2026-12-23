import { modelError } from './geometry.js';
import { checkProject } from './transaction.js';

const LIMIT = 128;
const TTL = 15 * 60_000;
const modelWrites = new Set([
    'apply_model_operations', 'apply_gap_candidate', 'resize_from_anchor', 'adaptive_vertex_extrude',
    'create_bent_cube_chain', 'create_edge_trim', 'create_layered_cubes', 'mirror_component',
]);
const previewWrites = new Set(['fit_gap_cube', 'assign_uv_inherit_density', 'rotate_linked_cubes',
    'paint_face_grid', 'shade_model_base', 'generate_ysm_motion', 'create_hollow_shell', 'create_cube_array', 'create_grid_relief']);

export function isModelWrite(name, args) {
    return modelWrites.has(name) || (previewWrites.has(name) && args.previewOnly === false);
}

export function protectSchema(z, tool) {
    const always = modelWrites.has(tool.name);
    if (!always && !previewWrites.has(tool.name)) return tool.parameters;
    const projectId = z.string().min(1).describe('从 get_model_project_state 读取的当前工程 UUID。');
    const expectedRevision = z.number().int().nonnegative().describe('从 get_model_project_state 读取的当前工程修订号。');
    return tool.parameters.extend({
        projectId: always ? projectId : projectId.optional(),
        expectedRevision: always ? expectedRevision : expectedRevision.optional(),
        operationId: z.string().min(1).max(128).optional().describe('写操作的可选幂等标识。同一次提交重试时使用相同参数和标识。'),
    });
}

function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
    return value;
}

export function createWriteLedger(now = Date.now) {
    const entries = new Map();
    const keyOf = (projectId, id) => JSON.stringify([projectId, id]);
    function prune() {
        const time = now();
        for (const [key, entry] of entries) {
            if (entry.status !== 'pending' && time - entry.updatedAt >= TTL) entries.delete(key);
        }
    }
    function query({ projectId, operationId }) {
        checkProject({ projectId });
        prune();
        const entry = entries.get(keyOf(projectId, operationId));
        if (!entry) return { status: 'unknown', operationId };
        const { name, status, result, updatedAt } = entry;
        return { operationId, tool: name, status, result, updatedAt };
    }
    async function execute(name, args, run) {
        if (!args.projectId || args.expectedRevision === undefined) {
            throw modelError('PROJECT_GUARD_REQUIRED', '写操作需要 projectId 和 expectedRevision。请先读取当前工程状态。');
        }
        checkProject({ projectId: args.projectId });
        if (!args.operationId) {
            checkProject(args);
            return run();
        }
        prune();
        const key = keyOf(args.projectId, args.operationId);
        const signature = JSON.stringify(canonical(args));
        const previous = entries.get(key);
        if (previous) {
            if (previous.name !== name || previous.signature !== signature) {
                throw modelError('OPERATION_ID_CONFLICT', '此 operationId 已对应另一组参数。');
            }
            if (previous.status === 'pending') throw modelError('OPERATION_PENDING', '此写操作仍在处理中，请查询其状态。');
            if (previous.failure) throw previous.failure;
            return previous.result;
        }
        checkProject(args);
        if (entries.size >= LIMIT) {
            const oldest = [...entries].filter(([, entry]) => entry.status !== 'pending')
                .sort(([, a], [, b]) => a.updatedAt - b.updatedAt)[0];
            if (!oldest) throw modelError('OPERATION_QUEUE_FULL', '近期写操作仍在处理中。');
            entries.delete(oldest[0]);
        }
        const entry = { name, signature, status: 'pending', updatedAt: now() };
        entries.set(key, entry);
        try {
            const result = await run();
            let data = result;
            if (result?.content) {
                const text = result.content.find(item => item.type === 'text')?.text;
                if (text) {
                    try { data = JSON.parse(text); } catch { data = { message: text }; }
                } else data = {};
            }
            entry.result = data;
            entry.status = result?.isError || data?.ok === false ? 'failed' : data?.applied === false ? 'no_change' : 'completed';
            return result;
        } catch (error) {
            entry.status = 'failed';
            entry.failure = error;
            entry.result = { code: error.code || 'TOOL_FAILED', error: error.message };
            throw error;
        } finally {
            entry.updatedAt = now();
        }
    }
    return { query, execute, clear: () => entries.clear() };
}
