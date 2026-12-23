const EPSILON = 1e-8;
const CUBE_AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

export const corners = Array.from({ length: 8 }, (_, index) =>
    [1, 2, 4].map(bit => index & bit ? 1 : -1)
);
export const edgeVertices = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7],
];
const faceDefinitions = [
    ['north', 2, -1, [0, 2, 3, 1]], ['east', 0, 1, [1, 3, 7, 5]],
    ['south', 2, 1, [4, 5, 7, 6]], ['west', 0, -1, [0, 4, 6, 2]],
    ['up', 1, 1, [2, 6, 7, 3]], ['down', 1, -1, [0, 1, 5, 4]],
];

export function modelError(code, message, details) {
    return Object.assign(new Error(message), { code, details });
}

function resolve(nodes, id, label) {
    const exact = nodes.find(node => node.uuid === id);
    if (exact) return exact;
    const matches = nodes.filter(node => node.name === id);
    if (matches.length > 1) {
        throw modelError('AMBIGUOUS_TARGET', `${label} ${id} 重名，请使用 UUID。`, matches.map(node => node.uuid));
    }
    if (!matches.length) throw modelError('TARGET_NOT_FOUND', `找不到${label} ${id}。`);
    return matches[0];
}

export function resolveCube(id) {
    return resolve(Cube.all, id, '方块');
}

export function resolveNode(id) {
    return resolve([...Cube.all, ...Group.all], id, '方块或骨骼');
}

export function resolveCubes(targets, { includeChildren = true, all = false } = {}) {
    if (targets !== undefined && !Array.isArray(targets)) targets = [targets];
    if (!targets?.length && all) return [...Cube.all];
    const nodes = targets?.length
        ? targets.map(id => resolveNode(id))
        : [...Cube.selected, ...(Group.multi_selected || [])];
    const cubes = new Set();
    function visit(node) {
        if (node instanceof Cube) cubes.add(node);
        else if (node instanceof Group && includeChildren) node.children.forEach(visit);
    }
    nodes.forEach(visit);
    return [...cubes];
}

function vec(array) {
    return new THREE.Vector3().fromArray(array);
}

function nativeMatrix(mesh) {
    mesh.updateWorldMatrix(true, false);
    return mesh.matrixWorld.clone();
}

function displaying() {
    return Modes.display || Modes.selected?.id === 'display';
}

function rootMatrix(pose) {
    if (pose === 'edit' && displaying()) {
        // 退出展示槽时，非居中网格的原生预览场景恢复到 (-8, 0, -8)。
        const offset = Format.centered_grid === false ? -8 : 0;
        return new THREE.Matrix4().makeTranslation(offset, 0, offset);
    }
    return Project?.model_3d ? nativeMatrix(Project.model_3d) : new THREE.Matrix4();
}

function formatRotation(rotation, order) {
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(
        ...(rotation || [0, 0, 0]).map(angle => angle * Math.PI / 180), order || Format.euler_order || 'ZYX'
    ));
}

function isGroup(node) {
    return node instanceof Group;
}

function parentUsesAbsolutePosition(parent) {
    return isGroup(parent) && (parent.getTypeBehavior?.('use_absolute_position') ?? true);
}

function localPosition(origin, parent) {
    const position = vec(origin || [0, 0, 0]);
    return parentUsesAbsolutePosition(parent) ? position.sub(vec(parent.origin)) : position;
}

export function parentMatrix(parent, { pose = 'viewport' } = {}) {
    if (!Format.bone_rig || !isGroup(parent)) return rootMatrix(pose);
    if (pose === 'viewport' && parent.mesh) return nativeMatrix(parent.mesh);
    const position = localPosition(parent.origin, parent.parent);
    const rotation = formatRotation(parent.rotation, parent.mesh?.rotation.order);
    const scale = vec((parent.scale || [1, 1, 1]).map(value => value || 1e-7));
    return parentMatrix(parent.parent, { pose }).multiply(new THREE.Matrix4().compose(position, rotation, scale));
}

function cubeScale(spec) {
    if (!Format.rotate_cubes || !spec.rescale) return new THREE.Vector3(1, 1, 1);
    const factors = spec.rotation.map(angle => {
        angle = Math.abs(angle);
        if (angle > 45) angle = 90 - angle;
        return 1 / Math.cos(angle * Math.PI / 180);
    });
    return new THREE.Vector3(factors[1] * factors[2], factors[0] * factors[2], factors[0] * factors[1]);
}

function composeCube(spec, parent, pose) {
    const position = localPosition(spec.origin, Format.bone_rig ? parent : null);
    const rotation = formatRotation(spec.rotation, spec.mesh?.rotation.order);
    return parentMatrix(parent, { pose }).multiply(new THREE.Matrix4().compose(position, rotation, cubeScale(spec)));
}

function endpoints(spec, inflate) {
    const stretch = spec.stretch || [1, 1, 1];
    const center = spec.from.map((from, axis) => (from + spec.to[axis]) / 2);
    const half = spec.from.map((from, axis) => ((spec.to[axis] - from) / 2 + inflate) * stretch[axis]);
    return [center.map((value, axis) => value - half[axis]), center.map((value, axis) => value + half[axis])];
}

function verticesFrom(from, to) {
    return corners.map(corner => vec(corner.map((sign, axis) => sign < 0 ? from[axis] : to[axis])));
}

function viewportVertices(cube, from, to, origin, matrix) {
    if (typeof cube.mesh?.geometry?.getAttribute !== 'function') return undefined;
    const position = cube.mesh.geometry.getAttribute('position');
    if (!position?.count) return undefined;
    const nativeVertices = Array.from({ length: position.count }, (_, index) => new THREE.Vector3().fromBufferAttribute(position, index));
    // 原生视口给零厚度轴加一个很小的渲染偏移。用原生顶点读取最终值，保留原角点编号。
    const localTo = to.map((value, axis) => value === from[axis] ? value + 0.001 : value);
    return verticesFrom(from, localTo).map(vertex => {
        vertex.sub(origin);
        const native = nativeVertices.reduce((nearest, sample) =>
            sample.distanceToSquared(vertex) < nearest.distanceToSquared(vertex) ? sample : nearest
        );
        return native.clone().applyMatrix4(matrix);
    });
}

function buildGeometry(spec, matrix, cube, { includeInflate = true, readViewport = false } = {}) {
    const origin = vec(spec.origin || [0, 0, 0]);
    const originalVertices = verticesFrom(spec.from, spec.to);
    const [from, to] = endpoints(spec, includeInflate ? spec.inflate || 0 : 0);
    const localVertices = verticesFrom(from, to).map(vertex => vertex.sub(origin));
    const vertices = localVertices.map(vertex => vertex.clone().applyMatrix4(matrix));
    const axes = CUBE_AXES.map(axis => vec(axis).transformDirection(matrix));
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);
    const edges = edgeVertices.map((indices, i) => ({ id: `e${i}`, vertices: indices, length: vertices[indices[0]].distanceTo(vertices[indices[1]]) }));
    const faces = faceDefinitions.map(([id, axis, side, indices]) => {
        const center = indices.reduce((sum, index) => sum.add(vertices[index]), new THREE.Vector3()).multiplyScalar(0.25);
        const normal = vec(CUBE_AXES[axis]).multiplyScalar(side * (to[axis] < from[axis] ? -1 : 1)).applyNormalMatrix(normalMatrix);
        const area = new THREE.Vector3().subVectors(vertices[indices[1]], vertices[indices[0]])
            .cross(new THREE.Vector3().subVectors(vertices[indices[3]], vertices[indices[0]])).length();
        return { id, axis, side, vertices: indices, center, normal, area, enabled: spec.faces?.[id]?.texture !== null };
    });
    const center = vertices[0].clone().add(vertices[7]).multiplyScalar(0.5);
    const signedSize = vec(spec.to).sub(vec(spec.from));
    const originalSize = new THREE.Vector3(Math.abs(signedSize.x), Math.abs(signedSize.y), Math.abs(signedSize.z));
    const dimensions = new THREE.Vector3(...[1, 2, 4].map(index => vertices[0].distanceTo(vertices[index])));
    const bounds = new THREE.Box3().setFromPoints(vertices);
    const renderVertices = readViewport && includeInflate ? viewportVertices(cube, from, to, origin, matrix) : undefined;
    const rank = dimensions.toArray().filter(value => value > EPSILON).length;
    return {
        cube, id: cube?.uuid ?? spec.uuid, vertices, originalVertices, localVertices, renderVertices, worldPivot: new THREE.Vector3().setFromMatrixPosition(matrix),
        matrix, axes, edges, faces, bounds, center, dimensions, originalSize, signedSize, rank,
    };
}

function cubeMatrix(cube, pose) {
    const useMesh = cube.mesh && (pose === 'viewport' || (pose === 'edit' && !Modes.animate && !displaying()));
    return useMesh ? nativeMatrix(cube.mesh) : composeCube(cube, cube.parent, pose);
}

export function geometryFor(cube, options = {}) {
    const pose = options.pose || 'viewport';
    const readViewport = Boolean(options.readViewport && (pose === 'viewport' || (!Modes.animate && !displaying())));
    return buildGeometry(cube, cubeMatrix(cube, pose), cube, { ...options, readViewport });
}

function boundsForCube(cube, options) {
    const [from, to] = endpoints(cube, options.includeInflate === false ? 0 : cube.inflate || 0);
    const center = new THREE.Vector3(...from.map((value, axis) => (value + to[axis]) / 2 - cube.origin[axis]));
    const half = from.map((value, axis) => Math.abs(to[axis] - value) / 2);
    const matrix = cubeMatrix(cube, options.pose || 'viewport');
    center.applyMatrix4(matrix);
    const m = matrix.elements;
    const radius = new THREE.Vector3(...[0, 1, 2].map(i =>
        Math.abs(m[i]) * half[0] + Math.abs(m[i + 4]) * half[1] + Math.abs(m[i + 8]) * half[2]
    ));
    return new THREE.Box3(center.clone().sub(radius), center.add(radius));
}

export function geometryForSpec(spec, parent, options = {}) {
    return buildGeometry(spec, composeCube(spec, parent, options.pose || 'viewport'), undefined, options);
}

function uvInformation(cube) {
    return {
        boxUV: cube.box_uv, uvOffset: cube.uv_offset, mirror: cube.mirror_uv,
        faces: Object.fromEntries(Object.entries(cube.faces).map(([key, face]) => [key, {
            uv: [...face.uv], rotation: face.rotation, texture: face.texture,
        }])),
    };
}

function formatGeometry(cube, args) {
    const projected = args.responseMode === 'compact' || Boolean(args.vertexIds);
    const geometry = geometryFor(cube, { ...args, readViewport: !projected && (args.includeVertices ?? true) && args.space !== 'local' });
    const precision = args.precision ?? 5;
    const round = value => Number(value.toFixed(precision));
    const array = value => value.toArray().map(round);
    if (projected) {
        const ids = args.vertexIds ?? corners.map((_, index) => `v${index}`);
        return { id: cube.uuid, vertices: ids.map(vertexId => {
            const i = Number(vertexId.slice(1));
            return { vertexId,
                ...(args.space !== 'world' ? { local: array(geometry.localVertices[i]) } : {}),
                ...(args.space !== 'local' ? { world: array(geometry.vertices[i]) } : {}),
            };
        }) };
    }
    const rankNames = ['point', 'line', 'plane', 'solid'];
    const parentChain = [];
    for (let parent = cube.parent; isGroup(parent); parent = parent.parent) {
        const item = { uuid: parent.uuid, name: parent.name, origin: parent.origin.map(round), rotation: parent.rotation.map(round) };
        if (args.includeParentTransform) item.worldMatrix = parentMatrix(parent, args).elements.map(round);
        parentChain.push(item);
    }
    const result = {
        id: cube.uuid, name: cube.name, from: cube.from.map(round), to: cube.to.map(round),
        origin: cube.origin.map(round), rotation: cube.rotation.map(round), originalSize: array(geometry.originalSize),
        signedSize: array(geometry.signedSize), actualSize: array(geometry.dimensions), classification: rankNames[geometry.rank],
        worldPivot: array(geometry.worldPivot), worldMatrix: geometry.matrix.elements.map(round), localAxesWorld: geometry.axes.map(array),
        aabb: { min: array(geometry.bounds.min), max: array(geometry.bounds.max) },
        obb: { center: array(geometry.center), axes: geometry.axes.map(array), halfSize: array(geometry.dimensions.clone().multiplyScalar(0.5)),
            orthogonal: Math.max(...[[0, 1], [0, 2], [1, 2]].map(([a, b]) => Math.abs(geometry.axes[a].dot(geometry.axes[b])))) < EPSILON },
        parentChain,
    };
    if (args.includeVertices ?? true) {
        result.vertices = geometry.vertices.map((vertex, index) => ({
            vertexId: `v${index}`, corner: corners[index], original: array(geometry.originalVertices[index]),
            ...(args.space !== 'world' ? { local: array(geometry.localVertices[index]) } : {}),
            ...(args.space !== 'local' ? { world: array(vertex), ...(geometry.renderVertices ? { viewport: array(geometry.renderVertices[index]) } : {}) } : {}),
        }));
    }
    if (args.includeEdges) result.edges = geometry.edges.map(edge => ({ ...edge, vertices: edge.vertices.map(index => `v${index}`), length: round(edge.length) }));
    if (args.includeFaces || args.includeNormals) result.faces = geometry.faces.map(face => ({
        id: face.id, center: array(face.center), area: round(face.area), enabled: face.enabled,
        vertices: face.vertices.map(index => `v${index}`), ...(args.includeNormals ? { normal: array(face.normal) } : {}),
    }));
    if (args.includeInflate ?? true) {
        const before = geometryFor(cube, { ...args, includeInflate: false });
        result.inflate = { amount: cube.inflate || 0, stretch: cube.stretch || [1, 1, 1],
            uninflatedSize: array(before.dimensions), sizeDelta: array(geometry.dimensions.clone().sub(before.dimensions)) };
    }
    if (args.includeUV ?? true) result.uv = uvInformation(cube);
    return result;
}

function queryGeometry(args) {
    const start = performance.now();
    if (args.ids && args.targets) throw modelError('INVALID_TARGETS', 'ids 和 targets 只能指定一个。');
    const projected = args.responseMode === 'compact' || Boolean(args.vertexIds);
    if (projected && (args.includeVertices === false || args.includeEdges || args.includeFaces || args.includeNormals ||
        args.includeUV || args.includeParentTransform)) {
        throw modelError('INVALID_VERTEX_PROJECTION', '角点投影不能关闭顶点或同时请求边、面、法线、UV 或父变换。');
    }
    if (args.vertexIds && new Set(args.vertexIds).size !== args.vertexIds.length) {
        throw modelError('INVALID_VERTEX_PROJECTION', 'vertexIds 不能重复。');
    }
    let cubes = resolveCubes(args.ids ?? args.targets, { includeChildren: args.includeChildren, all: args.all });
    if (args.bounds) {
        const { min, max } = args.bounds;
        if (min.some((value, axis) => value > max[axis])) throw modelError('INVALID_BOUNDS', '查询范围的 min 必须小于或等于 max。');
        const bounds = new THREE.Box3(vec(min), vec(max));
        cubes = cubes.filter(cube => boundsForCube(cube, args).intersectsBox(bounds));
    }
    const offset = args.offset ?? 0;
    const limit = args.limit ?? 20;
    const result = cubes.slice(offset, offset + limit).map(cube => formatGeometry(cube, args));
    return { pose: args.pose || 'viewport', animatedViewport: Boolean(Modes.animate), space: args.space || 'both',
        total: cubes.length, offset, nextOffset: offset + limit < cubes.length ? offset + limit : null,
        ...(projected ? { includeInflate: args.includeInflate ?? true, precision: args.precision ?? 5 }
            : { elapsedMs: performance.now() - start }), cubes: result };
}

export function geometryTools(z) {
    const vector = z.tuple([z.number(), z.number(), z.number()]);
    return [{
        name: 'get_cube_geometry',
        description: '读取长方体的稳定角点、边、面、世界矩阵、骨骼链和包围盒。未指定 UUID 时读取选区，可分页。',
        parameters: z.object({
            ids: z.array(z.string()).max(500).optional().describe('方块或骨骼 UUID。唯一名称也可用。'),
            targets: z.array(z.string().min(1)).min(1).max(500).optional().describe('ids 的别名，二选一。'),
            responseMode: z.enum(['standard', 'compact']).optional().describe('compact 仅返回顶点坐标及查询上下文。'),
            vertexIds: z.array(z.string().regex(/^v[0-7]$/)).min(1).max(8).optional().describe('仅返回指定角点，不能同时请求边、面、法线、UV 或父变换。'),
            includeChildren: z.boolean().optional(), all: z.boolean().optional(),
            space: z.enum(['world', 'local', 'both']).optional(),
            pose: z.enum(['edit', 'viewport']).optional().describe('edit 读取静态编辑姿态，viewport 读取当前视口姿态。'),
            includeVertices: z.boolean().optional(), includeEdges: z.boolean().optional(), includeFaces: z.boolean().optional(),
            includeNormals: z.boolean().optional(), includeInflate: z.boolean().optional(), includeParentTransform: z.boolean().optional(),
            includeUV: z.boolean().optional(), offset: z.number().int().nonnegative().optional(), limit: z.number().int().min(1).max(100).optional(),
            precision: z.number().int().min(0).max(10).optional(), bounds: z.object({ min: vector, max: vector }).optional(),
        }),
        execute: queryGeometry,
    }];
}
