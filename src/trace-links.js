import { geometryFor, modelError, resolveCube } from './geometry.js';
import { cacheLinks } from './link-cache.js';
import { checkProject } from './transaction.js';

function matches(a, b, tolerance) {
    const found = [];
    if (a.bounds.distanceToPoint(b.center) > b.dimensions.length() / 2 + tolerance) return found;
    for (const parent of a.edges) {
        if (parent.length <= tolerance) continue;
        const [p, q] = parent.vertices.map(i => a.vertices[i]);
        for (const child of b.edges) {
            if (child.length <= tolerance || Math.abs(parent.length - child.length) > tolerance * 2) continue;
            const [r, s] = child.vertices.map(i => b.vertices[i]);
            const error = Math.min(Math.max(p.distanceTo(r), q.distanceTo(s)), Math.max(p.distanceTo(s), q.distanceTo(r)));
            if (error <= tolerance) found.push({ parentEdge: parent.id, childEdge: child.id });
        }
    }
    return found;
}

function trace({ root, targets, tolerance = 1e-5, responseMode }) {
    const cubes = targets.map(resolveCube);
    const ids = cubes.map(cube => cube.uuid);
    const start = resolveCube(root).uuid;
    if (!ids.includes(start) || new Set(ids).size !== ids.length) {
        throw modelError('INVALID_LINK_SELECTION', '目标必须包含根块且不能重复。');
    }
    const boxes = cubes.map(cube => geometryFor(cube, { pose: 'edit', includeInflate: false }));
    const graph = new Map(ids.map(id => [id, []]));
    const conflicts = [];
    for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
            const options = matches(boxes[i], boxes[j], tolerance);
            if (!options.length) continue;
            const parent = ids[i], child = ids[j];
            if (options.length > 1) {
                conflicts.push({ type: 'multiple_edges', parent, child, options });
                continue;
            }
            const [{ parentEdge, childEdge }] = options;
            graph.get(parent).push({ parent, child, parentEdge, childEdge });
            graph.get(child).push({ parent: child, child: parent, parentEdge: childEdge, childEdge: parentEdge });
        }
    }
    const visited = new Set([start]);
    const links = [];
    const processed = new Set();
    for (const id of visited) {
        for (const link of graph.get(id)) {
            if (processed.has(link.child)) continue;
            if (visited.has(link.child)) conflicts.push({ type: 'cycle', ...link });
            else {
                visited.add(link.child);
                links.push(link);
            }
        }
        processed.add(id);
    }
    const unreachable = ids.filter(id => !visited.has(id));
    const ready = !conflicts.length && !unreachable.length;
    if (responseMode === 'compact') {
        const state = checkProject();
        const children = new Map();
        if (ready) for (const { parent, child } of links) {
            if (!children.has(parent)) children.set(parent, []);
            children.get(parent).push(child);
        }
        const branches = [...children].filter(([, ids]) => ids.length > 1).map(([parent, children]) => ({ parent, children }));
        return { ...state, root: start, tolerance, ready, nodeCount: ids.length, branches, unreachable,
            ...(ready ? { linkTreeId: cacheLinks(state, cubes, links, tolerance) } : {}),
            conflicts: conflicts.slice(0, 8).map(({ type, parent, child }) => ({ type, parent, child })),
            conflictCount: conflicts.length, omittedConflicts: Math.max(0, conflicts.length - 8),
            expand: 'trace_cube_links responseMode=standard' };
    }
    return { root: start, tolerance, ready, links: ready ? links : [], conflicts, unreachable };
}

export function traceTools(z) {
    return [{
        name: 'trace_cube_links', description: '只读识别所列方块在编辑姿态下的完整共边，忽略 inflate。指定根块，返回可供 rotate_linked_cubes 使用的树；多边、环或断开时不猜连接。',
        parameters: z.object({ root: z.string().min(1), targets: z.array(z.string().min(1)).min(2).max(64),
            responseMode: z.enum(['standard', 'compact']).optional().describe('compact 仅在 ready 时返回临时 linkTreeId 代替 links。'),
            tolerance: z.number().positive().max(0.001).optional() }), execute: trace,
    }];
}
