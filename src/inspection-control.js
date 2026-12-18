import { modelError } from './geometry.js';
import { checkProject, projectState } from './transaction.js';

const inspectionNames = new Set(['inspect_silhouette', 'inspect_intersections', 'inspect_gaps', 'inspect_z_fighting']);
const active = new Map();
const MAX_JOBS = 4;

export function inspectionSchema(z, tool) {
    if (!inspectionNames.has(tool.name)) return tool.parameters;
    return tool.parameters.extend({ inspectionId: z.string().min(1).max(128).optional()
        .describe('可选调用编号。提供后，另一 MCP 调用可取消本次扫描。') });
}

export async function runInspection(tool, args, context) {
    if (!inspectionNames.has(tool.name) || !args.inspectionId) return tool.execute(args, context);
    const { projectId } = checkProject(args);
    const key = JSON.stringify([projectId, args.inspectionId]);
    if (active.has(key)) throw modelError('INSPECTION_ID_IN_USE', '该编号已在扫描中。');
    if (active.size >= MAX_JOBS) throw modelError('INSPECTION_QUEUE_FULL', '当前正在进行多项模型检查。');
    const controller = new AbortController();
    active.set(key, controller);
    const signal = context?.signal ? AbortSignal.any([context.signal, controller.signal]) : controller.signal;
    try {
        return await tool.execute(args, { ...context, signal });
    } finally {
        if (active.get(key) === controller) active.delete(key);
    }
}

export function inspectionControlTools(z) {
    return [{
        name: 'cancel_model_inspection',
        description: '使用当前 projectId 与检查调用的 inspectionId 请求取消分批扫描。',
        parameters: z.object({ projectId: z.string().min(1), inspectionId: z.string().min(1).max(128) }),
        execute({ projectId, inspectionId }) {
            checkProject({ projectId });
            const controller = active.get(JSON.stringify([projectId, inspectionId]));
            controller?.abort();
            return { ...projectState(), inspectionId, status: controller ? 'cancellation_requested' : 'unknown' };
        },
    }];
}

export function cancelAllInspections() {
    for (const controller of active.values()) controller.abort();
    active.clear();
}
