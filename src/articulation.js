import {edgeVertices, geometryFor, geometryForSpec, modelError, parentMatrix, resolveCube} from './geometry.js';
import {assertBounds} from './modeling.js';
import {renderComponent} from './preview.js';
import {checkProject, projectParameters, runTransaction} from './transaction.js';
import {readLinks, uvSignature} from './link-cache.js';

const pose = {pose: 'edit', includeInflate: false};
const name = 'rotate_linked_cubes';

function linkTree(args) {
    const children = new Map();
    const incoming = new Map();
    const links = args.links.map(link => {
        const parent = resolveCube(link.parent);
        const child = resolveCube(link.child);
        if (parent === child || incoming.has(child)) throw modelError('INVALID_LINK_TREE', '不允许自环或重复子节点。');
        if (!children.has(parent)) children.set(parent, []);
        if (!children.has(child)) children.set(child, []);
        children.get(parent).push(child);
        const resolved = {...link, parent, child};
        incoming.set(child, resolved);
        return resolved;
    });
    const cubes = [...children.keys()];
    const roots = cubes.filter(cube => !incoming.has(cube));
    function subtree(root) {
        const nodes = [root];
        for (const node of nodes) nodes.push(...children.get(node));
        return nodes;
    }
    if (roots.length !== 1 || subtree(roots[0]).length !== cubes.length) {
        throw modelError('INVALID_LINK_TREE', '链接必须构成一棵连通、无环的树。');
    }
    const hinge = incoming.get(resolveCube(args.hinge));
    if (!hinge) throw modelError('INVALID_HINGE', 'hinge 必须是链接树中的非根子节点。');
    const moving = subtree(hinge.child);
    for (const cube of moving) {
        for (let node = cube; node && node !== 'root'; node = node.parent) {
            if (node.locked) throw modelError('TARGET_LOCKED', `${node.name} 已锁定。`);
        }
    }
    return {links, cubes, hinge, moving};
}

function endpoints(geometry, edge) {
    const indices = edgeVertices[Number(edge.slice(1))];
    const points = indices.map(index => geometry.vertices[index]);
    if (!(points[0].distanceTo(points[1]) > 1e-8)) throw modelError('DEGENERATE_EDGE', '不能使用零长度铰链边。');
    return points;
}

function seamError({parent, child, parentEdge, childEdge}, geometries, tolerance) {
    const [a, b] = endpoints(geometries.get(parent), parentEdge);
    const [c, d] = endpoints(geometries.get(child), childEdge);
    const error = Math.min(Math.max(a.distanceTo(c), b.distanceTo(d)), Math.max(a.distanceTo(d), b.distanceTo(c)));
    if (!(error <= tolerance)) throw modelError('SEAM_MISMATCH', '链接两端的世界边不重合。', {
        parent: parent.uuid, child: child.uuid, parentEdge, childEdge, error, tolerance,
    });
    return error;
}

function rotatedSpec(cube, before, transform) {
    const parent = parentMatrix(cube.parent, pose);
    if (!Number.isFinite(parent.determinant()) || !parent.determinant()) {
        throw modelError('NON_INVERTIBLE_TRANSFORM', '父级变换无法求逆。');
    }
    const inverse = parent.invert();
    const local = inverse.clone().multiply(transform).multiply(before.matrix);
    // 两个枢轴均转入父空间后取差，无论父级采用绝对还是相对坐标都无需另加骨骼原点。
    const delta = new THREE.Vector3().setFromMatrixPosition(local).sub(before.worldPivot.clone().applyMatrix4(inverse)).toArray();
    const shift = values => values.map((v, i) => v + delta[i]);
    const order = cube.mesh?.rotation.order || Format.euler_order || 'ZYX';
    const euler = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(local), order);
    const rotation = [euler.x, euler.y, euler.z].map(value => value * 180 / Math.PI);
    const spec = {from: shift(cube.from), to: shift(cube.to), origin: shift(cube.origin), rotation};
    assertBounds(cube, spec.from, spec.to);
    return spec;
}

function rotate(args) {
    const previewOnly = args.previewOnly !== false;
    if (!previewOnly && (!args.projectId || args.expectedRevision === undefined)) {
        throw modelError('PROJECT_GUARD_REQUIRED', '提交需要 projectId 和 expectedRevision。');
    }
    const state = checkProject({...args, modes: ['edit']});
    if (Format.rotate_cubes === false || Format.rotation_limit || Format.rotation_snap) {
        throw modelError('UNSUPPORTED_ROTATION', '本工具要求支持自由旋转方块的格式。');
    }
    if (!args.angle || !Number.isFinite(args.angle)) throw modelError('INVALID_ANGLE', '请指定非零旋转角度。');
    if ((args.links !== undefined) === (args.linkTreeId !== undefined)) {
        throw modelError('INVALID_LINK_SOURCE', '必须且只能指定 links 或 linkTreeId。');
    }
    if (args.linkTreeId !== undefined) {
        const {linkTreeId, ...rest} = args;
        args = {...rest, ...readLinks(state, linkTreeId, args.tolerance)};
    }
    const {links, cubes, hinge, moving} = linkTree(args);
    const tolerance = args.tolerance ?? 1e-5;
    const before = new Map(cubes.map(cube => [cube, geometryFor(cube, pose)]));
    const seams = links.map(link => ({...link, parent: link.parent.uuid, child: link.child.uuid,
        beforeError: seamError(link, before, tolerance)}));
    const [start, end] = endpoints(before.get(hinge.parent), hinge.parentEdge);
    const direction = end.clone().sub(start).normalize();
    const transform = new THREE.Matrix4().makeTranslation(...start.toArray())
        .multiply(new THREE.Matrix4().makeRotationAxis(direction, args.angle * Math.PI / 180))
        .multiply(new THREE.Matrix4().makeTranslation(...start.clone().negate().toArray()));
    const replacements = moving.map(cube => ({cube, spec: rotatedSpec(cube, before.get(cube), transform), uv: uvSignature(cube)}));
    function verify(native) {
        const after = new Map(before);
        const moved = replacements.map(({cube, spec, uv}) => {
            const geometry = native ? geometryFor(cube, pose) : geometryForSpec({...spec, stretch: cube.stretch,
                rescale: cube.rescale, mesh: cube.mesh}, cube.parent, pose);
            after.set(cube, geometry);
            const vertexError = Math.max(...before.get(cube).vertices.map((point, i) =>
                point.clone().applyMatrix4(transform).distanceTo(geometry.vertices[i])));
            if (!(vertexError <= 1e-5)) throw modelError('GEOMETRY_MISMATCH', '父级变换或格式限制导致方块不能刚性旋转。', {uuid: cube.uuid, vertexError});
            if (uvSignature(cube) !== uv) throw modelError('UV_CHANGED', `方块 ${cube.name} 的 UV 发生变化。`);
            return {uuid: cube.uuid, name: cube.name, ...spec, vertexError};
        });
        links.forEach((link, i) => { seams[i].afterError = seamError(link, after, tolerance); });
        return moved;
    }
    let moved = verify(false);
    const preview = args.visualize && renderComponent(cubes, {compare: true, pose: 'edit', views: ['front', 'iso_front_right']}, {replacements});
    if (!previewOnly) {
        moved = runTransaction('Rotate linked cubes', {elements: moving, projectId: state.projectId,
            expectedRevision: state.revision, operation: {type: name, ...args}}, () => {
            for (const {cube, spec} of replacements) {
                for (const [key, values] of Object.entries(spec)) cube[key].splice(0, 3, ...values);
                cube.preview_controller?.updateTransform?.(cube);
                cube.preview_controller?.updateGeometry?.(cube);
            }
            return verify(true);
        });
    }
    const result = {...checkProject(), previewOnly, hinge: hinge.child.uuid, angle: args.angle, tolerance,
        ...(args.responseMode === 'compact' ? {
            ...(args.operationId ? {operationId: args.operationId} : {}),
            movedIds: moved.map(item => item.uuid), movedCount: moved.length,
            maxVertexError: Math.max(...moved.map(item => item.vertexError)),
            maxSeamError: Math.max(...seams.map(item => Math.max(item.beforeError, item.afterError))),
            anomalies: [], ...(previewOnly ? {expand: 'rotate_linked_cubes previewOnly=true responseMode=standard'} : {}),
        } : {axis: {start: start.toArray(), end: end.toArray(), direction: direction.toArray()}, moved, seams})};
    if (!preview) return result;
    return {content: [{type: 'text', text: JSON.stringify({...result, views: preview.views})},
        {type: 'image', mimeType: 'image/png', data: preview.image.slice('data:image/png;base64,'.length)}]};
}

export function articulationTools(z) {
    const id = z.string().min(1);
    const edge = z.string().regex(/^e(?:[0-9]|1[01])$/);
    return [{name, description: '按 links 或 linkTreeId 的世界共边旋转指定子节点及下游，忽略 inflate。默认只预览。',
        parameters: z.object({...projectParameters(z), links: z.array(z.object({parent: id, child: id, parentEdge: edge, childEdge: edge})).min(1).max(256).optional(),
            linkTreeId: id.optional().describe('与 links 二选一；失效后重新 trace_cube_links。'),
            responseMode: z.enum(['standard', 'compact']).optional(),
            hinge: id.describe('铰链下游首块的 UUID 或唯一名称'), angle: z.number().min(-360).max(360).describe('沿父边起点到终点右手旋转的增量角度（度），非零'),
            tolerance: z.number().positive().max(0.01).optional(), visualize: z.boolean().optional(), previewOnly: z.boolean().optional()}),
        execute: rotate}];
}
