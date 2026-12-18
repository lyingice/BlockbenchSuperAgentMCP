import {
    corners, geometryFor, geometryForSpec, modelError, parentMatrix, resolveCube, resolveCubes, resolveNode,
} from './geometry.js';
import {checkProject, projectParameters, runTransaction} from './transaction.js';
import {prepareFaceUvInheritance, resolveUvStyleReference, uvStylePolicySchema} from './uv.js';

const AXES = ['x', 'y', 'z'];
const FACES = ['north', 'east', 'south', 'west', 'up', 'down'];
const FACE_AXES = {north: 2, east: 0, south: 2, west: 0, up: 1, down: 1};
const FACE_SIDES = {north: -1, east: 1, south: 1, west: -1, up: 1, down: -1};
// Blockbench 中未旋转面的 U/V 对应的局部轴与正方向。
const FACE_UV_AXES = {
    north: [[0, -1], [1, -1]], east: [[2, -1], [1, -1]], south: [[0, 1], [1, -1]],
    west: [[2, 1], [1, -1]], up: [[0, 1], [2, 1]], down: [[0, 1], [2, -1]],
};
const RAD = Math.PI / 180;
const EPS = 1e-7;
const WORLD_TOLERANCE = 1e-5;
const vec = values => new THREE.Vector3().fromArray(values);
const unit = (axis, sign = 1) => new THREE.Vector3().setComponent(axis, sign);
const root = parent => parent || 'root';
const isRig = () => Boolean(globalThis.Format?.bone_rig);
const rotationOrder = () => globalThis.Format?.euler_order || 'ZYX';
const axisIndex = axis => typeof axis === 'number' ? axis : AXES.indexOf(axis?.replace(/^local_/, ''));
const longestAxis = size => size.indexOf(Math.max(...size));

function fail(code, message, details) {
    throw modelError(code, message, details);
}

function requireNear(actual, expected, label) {
    const error = actual.distanceTo(expected);
    if (!(error <= WORLD_TOLERANCE)) {
        fail('GEOMETRY_MISMATCH', `${label}的世界坐标超出允许误差。`, {
            expected: expected.toArray(), actual: actual.toArray(), error,
        });
    }
    return error;
}

function verifyVertices(actual, expected, label) {
    return Math.max(...actual.vertices.map((vertex, index) => requireNear(vertex, expected[index], label)));
}

function inverse(matrix) {
    const determinant = matrix.determinant();
    if (!Number.isFinite(determinant) || determinant === 0) {
        fail('NON_INVERTIBLE_TRANSFORM', '父级变换无法求逆。');
    }
    return matrix.clone().invert();
}

// parentMatrix 的原点在组枢轴，Cube 的 from/to/origin 使用父级的绝对模型坐标。
function modelMatrix(parent) {
    const matrix = parentMatrix(parent).clone();
    if (isRig() && parent instanceof Group && (parent.getTypeBehavior?.('use_absolute_position') ?? true)) {
        matrix.multiply(new THREE.Matrix4().makeTranslation(...parent.origin.map(value => -value)));
    }
    return matrix;
}

function quaternion(rotation, order = rotationOrder()) {
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation.map(value => value * RAD), order));
}

function angles(orientation) {
    const matrix = new THREE.Matrix4().makeRotationFromQuaternion(orientation).elements;
    const [i, j, k] = Array.from(rotationOrder(), key => AXES.indexOf(key.toLowerCase()));
    const sign = (j - i + 3) % 3 === 1 ? 1 : -1;
    const at = (row, column) => matrix[column * 4 + row];
    const cosine = Math.hypot(at(j, k), at(k, k));
    const degrees = [0, 0, 0];
    // 用实际余弦判定万向节锁，避免接近 90° 时提前丢弃一轴转角。
    degrees[j] = Math.atan2(sign * at(i, k), cosine) / RAD;
    if (cosine > 1e-12) {
        degrees[i] = Math.atan2(-sign * at(j, k), at(k, k)) / RAD;
        degrees[k] = Math.atan2(-sign * at(i, j), at(i, i)) / RAD;
    } else {
        degrees[i] = Math.atan2(sign * at(k, j), at(j, j)) / RAD;
    }
    return degrees;
}

function vertexIndex(vertex) {
    if (vertex === undefined) return 7;
    if (typeof vertex === 'string') return Number(vertex.slice(1));
    if (typeof vertex === 'number') return vertex;
    return vertex.reduce((index, sign, axis) => index | (sign > 0 ? 1 << axis : 0), 0);
}

function findFeature(features, id, kind) {
    const feature = features.find(entry => entry.id === id);
    if (!feature) fail('INVALID_FEATURE', `找不到${kind} ${id}。`);
    return feature;
}

function edgeFor(geometry, edge) {
    if (Array.isArray(edge)) {
        const [first, second] = edge.map(vertexIndex);
        const match = geometry.edges.find(item => item.vertices.includes(first) && item.vertices.includes(second));
        if (match && first !== second) return match;
        fail('INVALID_EDGE', '指定的两个角点必须构成方块的一条边。');
    }
    return findFeature(geometry.edges, typeof edge === 'number' ? `e${edge}` : edge, '边');
}

function selection(targets, includeChildren) {
    const cubes = resolveCubes(targets, {includeChildren});
    if (!cubes.length) fail('TARGET_NOT_FOUND', '请选择或指定至少一个方块。');
    return cubes;
}

function sourceCube(args) {
    return args.source || args.id ? resolveCube(args.source ?? args.id) : selection()[0];
}

export function assertBounds(cube, from, to) {
    if (![...from, ...to].every(Number.isFinite)) fail('INVALID_SIZE', '方块坐标必须是有限数值。');
    const limiter = globalThis.Format?.cube_size_limiter;
    if (limiter?.test && !globalThis.settings?.deactivate_size_limit?.value && limiter.test(cube, {from, to})) {
        fail('CUBE_SIZE_LIMIT', '方块尺寸超出当前格式的范围。');
    }
}

function cubeSpec(cube, {preserveShape = false} = {}) {
    const faces = Object.fromEntries(FACES.flatMap(key => {
        const face = cube.faces?.[key];
        if (!face) return [];
        return [[key, {...(face.getUndoCopy?.() ?? face), uv: face.uv?.slice(), texture: face.texture}]];
    }));
    return {
        faces, box_uv: cube.box_uv, uv_offset: cube.uv_offset?.slice(), mirror_uv: cube.mirror_uv,
        autouv: 0, color: cube.color, shade: cube.shade, light_emission: cube.light_emission,
        render_order: cube.render_order, visibility: cube.visibility, export: cube.export,
        ...(preserveShape ? {inflate: cube.inflate, stretch: cube.stretch?.slice(), rescale: cube.rescale} : {}),
    };
}

function appearance(spec, options) {
    const color = options.material?.color ?? options.color;
    const texture = options.material?.texture ?? options.texture;
    if (color !== undefined) spec.color = color;
    if (options.shade !== undefined) spec.shade = options.shade;
    if (texture !== undefined) {
        const textures = globalThis.Texture?.all ?? [];
        const matches = textures.filter(item => item.name === texture);
        const match = textures.find(item => item.uuid === texture) ?? (matches.length === 1 ? matches[0] : null);
        if (!match) fail('TEXTURE_NOT_FOUND', `无法用唯一名称或 UUID 找到纹理 ${texture}。`);
        for (const face of Object.values(spec.faces)) {
            if (face.texture !== null) face.texture = match.uuid;
        }
    }
}

function summary(cube) {
    return {
        uuid: cube.uuid, name: cube.name, parent: cube.parent?.uuid ?? null,
        from: cube.from.slice(), to: cube.to.slice(), origin: cube.origin.slice(), rotation: cube.rotation.slice(),
    };
}

function createCube(tx, plan, parent) {
    const cube = tx.createCube(plan.detached ?? plan.spec, root(parent));
    assertBounds(cube, cube.from, cube.to);
    return cube;
}

function prepared(apply, {elements = [], groups = [], textures = [], outliner = false, ...options} = {}) {
    return {elements, groups, textures, outliner, ...options, apply};
}

function hasTexture(face) {
    if (!face || face.texture === null) return false;
    return Boolean(face.getTexture?.() || globalThis.Texture?.all?.some(texture => texture.uuid === face.texture));
}

function uvReferenceFace(cube, key) {
    const valid = face => {
        const entry = cube.faces?.[face];
        return hasTexture(entry) && (cube.box_uv || (entry.uv?.length === 4 && entry.uv.every(Number.isFinite)
            && entry.uv[0] !== entry.uv[2] && entry.uv[1] !== entry.uv[3]));
    };
    return valid(key) ? key : FACES.find(valid);
}

function prepareCreatedCubes(plans, apply, inheritByDefault = false) {
    const requests = new Map();
    for (const plan of plans) {
        const {options, uvParent} = plan;
        if (plan.group || !plan.referenceCube) continue;
        const policy = options.uvPolicy;
        const referenceCube = policy ? resolveUvStyleReference(policy, plan.referenceCube) : plan.referenceCube;
        if (globalThis.Format?.rotate_cubes === false && plan.spec.rotation.some(angle => Math.abs(angle) > EPS)) {
            fail('CUBE_ROTATION_UNSUPPORTED', '当前格式不支持所需的方块局部旋转。');
        }
        const inherit = options.inheritUVScale ?? inheritByDefault;
        const layout = policy ? (policy.independent === false ? 'share' : 'independent')
            : options.uvLayout ?? (inherit || options.uvDensity !== undefined ? 'independent' : 'share');
        if (layout === 'share' && options.uvDensity !== undefined) fail('INVALID_UV_OPTIONS', '显式 UV 密度需要独立 UV。');
        if (layout === 'share' && !policy) {
            continue;
        }
        // 在一个计划内一次分配所有相关面的图集空间，避免链段和包边互相占位。
        const {spec} = plan;
        const size = spec.to.map((value, axis) => Math.abs((value - spec.from[axis] + 2 * (spec.inflate ?? 0)) * (spec.stretch?.[axis] ?? 1)));
        const faces = FACES.flatMap(face => {
            if (spec.faces[face]?.texture === null || FACE_UV_AXES[face].some(([axis]) => size[axis] <= EPS)) return [];
            const referenceFace = uvReferenceFace(referenceCube, face);
            return referenceFace ? [{face, referenceCube, referenceFace, pixelsPerUnit: options.uvDensity}] : [];
        });
        if (!faces.length) {
            if (policy || options.uvLayout === 'independent' || options.uvDensity !== undefined) {
                fail('NO_UV_FACES', '独立 UV 需要至少一个有纹理的源面及一个有效目标面。');
            }
            continue;
        }
        if (globalThis.Format?.box_uv && !globalThis.Format?.optional_box_uv && options.uvLayout === undefined && options.uvDensity === undefined && !policy) continue;
        const cube = new Cube(spec);
        plan.detached = cube;
        const padding = options.uvPadding ?? 1;
        const copyPixels = policy?.copyPixels ?? options.copyPixels ?? true;
        const key = JSON.stringify([layout, padding, copyPixels, policy]);
        const request = requests.get(key) ?? {layout, padding, copyPixels, uvPolicy: policy, faces: []};
        request.faces.push(...faces.map(face => ({...face, cube, parent: uvParent})));
        requests.set(key, request);
    }
    const uvPlans = [...requests.values()].map(request => {
        const plan = prepareFaceUvInheritance(request);
        if (!plan.ok) fail(plan.code, plan.error, plan);
        return plan;
    });
    return prepared(tx => {
        const result = apply(tx);
        const uv = uvPlans.map(plan => plan.apply(tx));
        if (uv.length) {
            const styles = uv.flatMap(item => item.faces.filter(face => face.style).map(({cubeId, face, style}) => ({cubeId, face, ...style})));
            const pixelDiff = uv.flatMap(item => item.textures.filter(texture => texture.pixelDiff)
                .map(({textureId, pixelDiff}) => ({textureId, ...pixelDiff})));
            result.uv = {faces: uv.reduce((sum, item) => sum + item.faces.length, 0),
                textures: [...new Set(uv.flatMap(item => item.textures.map(texture => texture.textureId)))],
                ...(styles.length && {styledFaces: styles.slice(0, 24), styledFaceCount: styles.length}),
                ...(pixelDiff.length && {pixelDiff})};
        }
        return result;
    }, {outliner: true, elements: uvPlans.flatMap(plan => plan.elements), textures: uvPlans.flatMap(plan => plan.textures),
        bitmap: uvPlans.some(plan => plan.bitmap), uv_mode: uvPlans.some(plan => plan.uv_mode)});
}

function anchorsFor(geometry, anchor, axis, cube) {
    const bit = 1 << axis;
    if (!anchor || anchor.type === 'side') {
        const fixedTo = anchor ? anchor.side === 'to'
            : Math.abs(cube.origin[axis] - cube.to[axis]) < Math.abs(cube.origin[axis] - cube.from[axis]);
        return corners.flatMap((_, index) => Boolean(index & bit) === fixedTo ? [index] : []);
    }
    const indices = anchor.type === 'vertex' ? [vertexIndex(anchor.corner)]
        : anchor.type === 'edge' ? edgeFor(geometry, anchor.edge).vertices
            : findFeature(geometry.faces, anchor.face, '面').vertices;
    if (indices.some(index => (index & bit) !== (indices[0] & bit))) {
        fail('INVALID_ANCHOR', '锚点横跨缩放轴的两端，无法进行单侧缩放。');
    }
    return indices;
}

function scaledUvs(cube, axis, fixedTo, ratio) {
    const next = {};
    if (!(ratio >= 0) || !Number.isFinite(ratio) || ratio === 1) return next;
    for (const key of FACES) {
        const face = cube.faces?.[key];
        if (face?.texture === null || face?.uv?.length !== 4) continue;
        const uvAxis = FACE_UV_AXES[key].findIndex(([faceAxis]) => faceAxis === axis);
        if (uvAxis < 0) continue;
        const turn = (((face.rotation || 0) / 90) % 4 + 4) % 4;
        const rectAxis = (uvAxis + turn) % 2;
        const reversed = uvAxis === 0 ? turn === 1 || turn === 2 : turn === 2 || turn === 3;
        const logicalSign = FACE_UV_AXES[key][uvAxis][1] * (reversed ? -1 : 1);
        const keep = rectAxis + (fixedTo === (logicalSign > 0) ? 2 : 0);
        const move = (keep + 2) % 4;
        const uv = face.uv.slice();
        uv[move] = uv[keep] + (uv[move] - uv[keep]) * ratio;
        const texture = face.getTexture?.();
        const project = globalThis.Project;
        const limit = rectAxis === 0 ? project?.getUVWidth?.(texture) ?? project?.texture_width
            : project?.getUVHeight?.(texture) ?? project?.texture_height;
        if (limit && (uv[move] < -EPS || uv[move] > limit + EPS)) {
            fail('UV_OUT_OF_BOUNDS', `保持像素密度会让 ${key} 面的 UV 超出纹理范围。`);
        }
        next[key] = uv;
    }
    return next;
}

function prepareResize(args) {
    const cube = sourceCube(args);
    if (cube.locked) fail('TARGET_LOCKED', `方块 ${cube.name} 已锁定。`);
    const before = geometryFor(cube);
    const size = cube.to.map((value, axis) => value - cube.from[axis]);
    const axis = axisIndex(args.axis ?? longestAxis(size.map(Math.abs)));
    const indices = anchorsFor(before, args.anchor, axis, cube);
    const fixedTo = Boolean(indices[0] & (1 << axis));
    const from = cube.from.slice();
    const to = cube.to.slice();
    const length = Math.abs(size[axis]) + args.amount;
    if (!Number.isFinite(length) || length < 0) fail('INVALID_SIZE', '缩放不能让自由端越过锚点。');
    const sign = Math.sign(size[axis]) || 1;
    if (fixedTo) from[axis] = to[axis] - length * sign;
    else to[axis] = from[axis] + length * sign;
    const previewGeometry = () => geometryForSpec({
        from, to, origin: cube.origin, rotation: cube.rotation, inflate: cube.inflate,
        stretch: cube.stretch, rescale: cube.rescale, mesh: cube.mesh,
    }, cube.parent);
    // stretch 绕盒中心作用。补偿同轴平移，固定实际渲染边界，同时保留原 origin。
    const rawPreview = previewGeometry();
    const correction = before.localVertices[indices[0]].getComponent(axis) - rawPreview.localVertices[indices[0]].getComponent(axis);
    from[axis] += correction;
    to[axis] += correction;
    assertBounds(cube, from, to);
    const preview = previewGeometry();
    const edgeLength = before.vertices[0].distanceTo(before.vertices[1 << axis]);
    const ratio = preview.vertices[0].distanceTo(preview.vertices[1 << axis]) / edgeLength;
    const replaceBoxUv = Boolean(cube.box_uv && globalThis.Format?.optional_box_uv);
    const uv = args.preserveUVScale && edgeLength > EPS && (!cube.box_uv || replaceBoxUv) ? scaledUvs(cube, axis, fixedTo, ratio) : {};
    const convertUv = replaceBoxUv && Object.keys(uv).length > 0;
    const validate = after => {
        requireNear(after.worldPivot, before.worldPivot, '原枢轴');
        return Math.max(...indices.map(index => requireNear(after.vertices[index], before.vertices[index], '固定锚点')));
    };
    validate(preview);
    return prepared(() => {
        cube.from[axis] = from[axis];
        cube.to[axis] = to[axis];
        if (convertUv) cube.box_uv = false;
        for (const [key, rect] of Object.entries(uv)) cube.faces[key].uv = rect;
        const controller = cube.preview_controller;
        controller?.updateGeometry?.(cube);
        controller?.updateUV?.(cube);
        const anchorError = validate(geometryFor(cube));
        return {updated: [summary(cube)], axis: `local_${AXES[axis]}`, amount: args.amount, anchorIndices: indices, anchorError,
            ...(convertUv ? {uvLayout: 'per_face'} : {})};
    }, {elements: [cube], uv_mode: convertUv,
        adaptationPreview: {replacements: [{cube: cube.uuid, spec: {from, to}}]}});
}

function frameFor(geometry, parent) {
    const toLocal = inverse(modelMatrix(parent));
    const basis = new THREE.Matrix4().extractRotation(toLocal.clone().multiply(geometry.matrix));
    const orientation = new THREE.Quaternion().setFromRotationMatrix(basis).normalize();
    const origin = geometry.worldPivot.clone().applyMatrix4(toLocal);
    const back = orientation.clone().invert();
    const points = geometry.vertices.map(point => point.clone().applyMatrix4(toLocal).sub(origin).applyQuaternion(back));
    const signedSize = points[7].clone().sub(points[0]).toArray();
    return {toLocal, orientation, points, signedSize, size: signedSize.map(Math.abs)};
}

function resolveExtrusionAxis(axis, direction, size) {
    const signedAxis = typeof direction === 'string' && /^[+-][xyz]$/.test(direction) ? direction : null;
    return signedAxis ? AXES.indexOf(signedAxis[1]) : axisIndex(axis === undefined || axis === 'auto' ? longestAxis(size) : axis);
}

function extent(spec, origin, ranges) {
    spec.origin = origin.toArray();
    spec.from = ranges.map(([from], axis) => spec.origin[axis] + from);
    spec.to = ranges.map(([, to], axis) => spec.origin[axis] + to);
    return spec;
}

function averageVertices(geometry, indices) {
    return indices.reduce((sum, index) => sum.add(geometry.vertices[index]), new THREE.Vector3()).divideScalar(indices.length);
}

function legacyRotation(frame, axis, sign, corner, delta, length) {
    // 旧插件已加载时复用纯几何函数。新插件不触发旧插件注册或编辑事务。
    const from = frame.points[0].toArray();
    const to = frame.points[7].toArray();
    const data = {min: from.map((value, i) => Math.min(value, to[i])), max: from.map((value, i) => Math.max(value, to[i])),
        size: frame.size, origin: [0, 0, 0], rotation: angles(frame.orientation)};
    const options = {axis, corner: corners[corner], invert: corners[corner][axis] !== sign, length};
    const previous = delta.some(Boolean)
        ? globalThis.KinkExtrudeModeler?.computeKinkExtrude?.(data, {...options, rotX: delta[0], rotY: delta[1], rotZ: delta[2]}, rotationOrder())?.Rnew
        : globalThis.VertexPivotExtrude?.computeVertexPivotExtrude?.(data, options, rotationOrder())?.R;
    if (!previous) return frame.orientation.clone().multiply(quaternion(delta));
    const [x, y, z] = previous;
    const matrix = new THREE.Matrix4().set(...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1);
    return new THREE.Quaternion().setFromRotationMatrix(matrix).normalize();
}

function extrusionPlan(source, geometry, parent, opts, name) {
    const frame = frameFor(geometry, parent);
    const axis = resolveExtrusionAxis(opts.axis, opts.direction, frame.size);
    const signedDirection = opts.direction === 'positive' || opts.direction?.[0] === '+' ? 1
        : opts.direction === 'negative' || opts.direction?.[0] === '-' ? -1 : undefined;
    const bit = 1 << axis;
    const rev = frame.signedSize[axis] < 0;
    const preferred = (signedDirection === -1) !== rev ? 7 ^ bit : 7;
    const pivotEdge = opts.pivotEdge === undefined ? undefined : edgeFor(geometry, opts.pivotEdge);
    const corner = vertexIndex(pivotEdge?.vertices[0] ?? opts.vertex ?? opts.corner ?? preferred);
    const natural = corners[corner][axis] * (rev ? -1 : 1);
    const sign = (signedDirection ?? natural) * (opts.direction === 'inward' || opts.invert ? -1 : 1);
    const section = [0, 1, 2].filter(index => index !== axis);
    const length = opts.length ?? Math.max(1, frame.size[axis]);
    const overlap = Math.min(opts.overlap ?? 0, opts.maxOverlap ?? Infinity);
    const pivotMode = opts.pivotEdge !== undefined ? 'edge' : opts.pivotMode ?? 'vertex';
    if (opts.lockVertex === true && (overlap > 0 || pivotMode !== 'vertex')) {
        fail('INCOMPATIBLE_ANCHOR', '共用顶点锁定需要顶点枢轴及零轴向重叠。');
    }
    const indices = pivotMode === 'edge' ? pivotEdge.vertices
        : pivotMode === 'face_center' ? corners.flatMap((_, index) => (index & bit) === (corner & bit) ? [index] : [])
            : [corner];
    if (indices.some(index => (index & bit) !== (indices[0] & bit))) {
        fail('INVALID_ANCHOR', '枢轴边必须位于垂直于延展轴的端面。');
    }
    const anchor = averageVertices(geometry, indices);
    const origin = anchor.clone().applyMatrix4(frame.toLocal);
    const delta = opts.rotation ?? [0, 0, 0];
    let orientation = legacyRotation(frame, axis, sign, corner, delta, length);
    if (Array.isArray(opts.direction)) {
        const direction = vec(opts.direction).transformDirection(frame.toLocal);
        if (direction.lengthSq() < EPS) fail('INVALID_DIRECTION', '世界延展方向不能为零。');
        const base = unit(axis, sign).applyQuaternion(frame.orientation);
        const align = new THREE.Quaternion().setFromUnitVectors(base, direction);
        orientation = orientation.premultiply(align);
    }
    const fromCorner = indices[0];
    const localBits = [0, 1, 2].reduce((index, component) =>
        index ^ (frame.signedSize[component] < 0 ? 1 << component : 0), fromCorner);
    const nearVertex = (localBits & ~bit) | (sign < 0 ? bit : 0);
    const nearIndices = indices.map(index => (nearVertex & bit) | ((index ^ fromCorner ^ localBits) & ~bit));
    const sectionSizes = [opts.width ?? frame.size[section[0]], opts.thickness ?? frame.size[section[1]]];
    const ranges = [0, 1, 2].map(component => {
        if (component === axis) return sign > 0 ? [-overlap, length] : [-length, overlap];
        const dimension = sectionSizes[section.indexOf(component)] * (opts.taper ?? 1);
        if (nearIndices.some(index => (index ^ nearVertex) & (1 << component))) return [-dimension / 2, dimension / 2];
        return nearVertex & (1 << component) ? [-dimension, 0] : [0, dimension];
    });
    const spec = extent({...cubeSpec(source), name, rotation: angles(orientation)}, origin, ranges);
    appearance(spec, opts);
    const lock = opts.lockVertex ?? (overlap === 0 && pivotMode === 'vertex');
    const preview = geometryForSpec(spec, parent);
    const validate = (actual, reference) => {
        const expected = averageVertices(reference, indices);
        const pivotError = requireNear(actual.worldPivot, expected, '延展枢轴');
        const joint = averageVertices(actual, nearIndices);
        const anchorError = !overlap ? requireNear(joint, expected, lock ? '共用顶点' : '共用锚点') : joint.distanceTo(expected);
        const vertexError = Math.max(...nearIndices.map((index, pair) => actual.vertices[index].distanceTo(reference.vertices[indices[pair]])));
        return {pivotError, anchorError, vertexError, anchor: expected.toArray(), sourceVertices: indices, createdVertices: nearIndices, lockedVertex: lock, overlap};
    };
    validate(preview, geometry);
    return {spec, preview, validate, axis, nextCorner: nearVertex ^ bit};
}

function prepareExtrusions(args, steps) {
    const source = sourceCube(args);
    const parent = source.parent;
    const baseOptions = steps ? args.segmentDefaults ?? {} : args;
    const segments = steps ?? [baseOptions];
    const plans = [];
    let view = geometryFor(source);
    let previous = source;
    let tip = args.vertex ?? args.corner ?? baseOptions.vertex ?? baseOptions.corner;
    for (const [index, segment] of segments.entries()) {
        const options = {...baseOptions, ...segment,
            axis: segment.axis ?? baseOptions.axis ?? plans.at(-1)?.axis,
            vertex: segment.vertex ?? segment.corner ?? tip};
        const name = segment.name ?? (steps ? `${args.name ?? `${source.name}_bend`}_${index + 1}` : `${source.name}_extrude`);
        const plan = extrusionPlan(previous, view, parent, options, name);
        plans.push({...plan, options, referenceCube: source, uvParent: parent});
        previous = plan.spec;
        view = plan.preview;
        tip = plan.nextCorner;
    }
    const prepared = prepareCreatedCubes(plans, tx => {
        let actualSource = geometryFor(source);
        const created = plans.map(plan => {
            const cube = createCube(tx, plan, parent);
            const actual = geometryFor(cube);
            const joint = plan.validate(actual, actualSource);
            actualSource = actual;
            return {...summary(cube), joint, axis: `local_${AXES[plan.axis]}`, nextCorner: plan.nextCorner};
        });
        return {source: source.uuid, created};
    }, true);
    prepared.adaptationPreview = {candidates: plans.map(plan => ({spec: plan.spec, parent: parent?.uuid ?? 'root'}))};
    return prepared;
}

function layerNormal(geometry, normal) {
    if (!Array.isArray(normal)) return findFeature(geometry.faces, normal ?? 'south', '面').normal;
    const local = vec(normal);
    if (local.lengthSq() < EPS) fail('INVALID_DIRECTION', '层叠法线不能为零。');
    return local.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(geometry.matrix));
}

function layerPlan(source, geometry, options, name) {
    const rawSize = source.to.map((value, axis) => value - source.from[axis]);
    const axis = axisIndex(options.axis ?? longestAxis(rawSize.map(Math.abs)));
    const scale = Array.isArray(options.scale) ? options.scale : [0, 1, 2].map(() => options.scale ?? 1);
    const size = rawSize.map((value, index) => (Math.sign(value) || 1) * (options.size?.[index] ?? (
        index === axis && options.length !== undefined ? options.length : Math.abs(value) * scale[index]
    )));
    const worldPivot = geometry.worldPivot.clone().addScaledVector(layerNormal(geometry, options.normal), options.offset ?? 0);
    const origin = worldPivot.clone().applyMatrix4(inverse(modelMatrix(source.parent)));
    const ranges = size.map((value, index) => {
        const center = (source.from[index] + source.to[index]) / 2 - source.origin[index];
        return [center - value / 2, center + value / 2];
    });
    const spec = extent({...cubeSpec(source, {preserveShape: true}), name, rotation: source.rotation.slice()}, origin, ranges);
    appearance(spec, options);
    return {spec, worldPivot, source, options, referenceCube: source, uvParent: source.parent};
}

function prepareLayered(args) {
    const cubes = selection(args.targets ?? args.source, args.includeChildren);
    const layers = (args.layers ?? [args]).map((item, index) => {
        const options = {...args, ...item};
        const overrides = new Map((options.adjustments ?? []).map(({id, ...override}) => {
            const cube = resolveCube(id);
            if (!cubes.includes(cube)) fail('INVALID_TARGET', `逐块调整的方块 ${id} 不在源选区。`);
            return [cube, override];
        }));
        const plans = cubes.map(cube => {
            const params = {...options, ...overrides.get(cube)};
            const name = overrides.get(cube)?.name ?? `${cube.name}${options.suffix ?? `_layer_${index + 1}`}`;
            return layerPlan(cube, geometryFor(cube), params, name);
        });
        return {groupName: options.groupName, plans};
    });
    return prepareCreatedCubes(layers.flatMap(layer => layer.plans), tx => {
        const created = [];
        const groups = [];
        for (const layer of layers) {
            const parents = new Map();
            for (const plan of layer.plans) {
                const {source, worldPivot} = plan;
                let parent = root(source.parent);
                if (layer.groupName && !parents.has(parent)) {
                    const group = tx.createGroup({name: layer.groupName, origin: parent.origin?.slice() ?? [0, 0, 0], texture: parent.texture}, parent);
                    parents.set(parent, group);
                    groups.push({uuid: group.uuid, name: group.name, parent: parent.uuid ?? null});
                }
                parent = parents.get(parent) ?? parent;
                const cube = createCube(tx, plan, parent);
                const actual = geometryFor(cube);
                requireNear(actual.worldPivot, worldPivot, '层叠枢轴');
                verifyVertices(actual, geometryForSpec(plan.spec, source.parent).vertices, '层叠角点');
                created.push({...summary(cube), source: source.uuid});
            }
        }
        return {created, groups};
    });
}

function trimEdges(cubes, args) {
    const selections = [];
    const unique = new Set();
    const views = new Map();
    function collect(cube, selector, faceId) {
        if (!views.has(cube)) {
            const geometry = geometryFor(cube);
            views.set(cube, {geometry, frame: frameFor(geometry, cube.parent)});
        }
        const {geometry, frame} = views.get(cube);
        const onFace = faceId && findFeature(geometry.faces, faceId, '面');
        const edges = selector !== undefined ? [edgeFor(geometry, selector)]
            : geometry.edges.filter(edge => edge.vertices.every(index => onFace.vertices.includes(index)));
        for (const edge of edges) {
            const faces = geometry.faces.filter(face => edge.vertices.every(index => face.vertices.includes(index)));
            const face = onFace || faces.find(item => item.id === 'down' || item.id === 'up') || faces[0];
            if (!faces.includes(face)) fail('INVALID_EDGE', `边 ${edge.id} 不在 ${face.id} 面上。`);
            const key = `${cube.uuid}/${edge.id}/${face.id}`;
            if (!unique.has(key)) selections.push({cube, geometry, frame, edge, face});
            unique.add(key);
        }
    }
    const selectors = args.edges ?? (args.edge === undefined ? null : [args.edge]);
    if (selectors) {
        for (const item of selectors) {
            if (typeof item === 'object' && !Array.isArray(item)) {
                collect(resolveCube(item.cube), item.edge, item.face ?? args.face);
            } else {
                for (const cube of cubes) collect(cube, item, args.face);
            }
        }
    } else {
        for (const cube of cubes) collect(cube, undefined, args.face ?? 'down');
    }
    return selections;
}

function trimPlan(entry, options, suffix) {
    const {cube, geometry, frame, edge, face} = entry;
    const [first, second] = edge.vertices;
    const axis = Math.log2(first ^ second);
    const normalAxis = FACE_AXES[face.id];
    const sideAxis = [0, 1, 2].find(index => index !== normalAxis && index !== axis);
    const a = frame.points[first];
    const b = frame.points[second];
    if (a.distanceTo(b) < EPS) fail('INVALID_EDGE', `方块 ${cube.name} 的边 ${edge.id} 长度为零。`);
    const middle = a.clone().add(b).multiplyScalar(0.5);
    const normal = face.normal.clone().multiplyScalar(options.offset ?? 0);
    const origin = averageVertices(geometry, edge.vertices).add(normal).applyMatrix4(frame.toLocal);
    const dimensions = [0, 1, 2].map(index => index === axis ? a.distanceTo(b) : index === normalAxis ? options.thickness : options.width);
    const ranges = dimensions.map(value => [-value / 2, value / 2]);
    const spec = extent({...cubeSpec(cube), name: `${cube.name}${suffix}_${edge.id}_${face.id}`, rotation: angles(frame.orientation)}, origin, ranges);
    appearance(spec, options);
    return {spec, source: cube, referenceCube: cube, uvParent: cube.parent, options, axis, edge: edge.id, face: face.id, halfWidth: dimensions[sideAxis] / 2,
        ends: [first, second].map(index => ({
            point: geometry.vertices[index], center: geometry.vertices[index].clone().add(normal),
            localSide: frame.points[index].getComponent(axis) <= middle.getComponent(axis) ? 'from' : 'to',
        })),
    };
}

function joinTrims(plans) {
    const junctions = new Map();
    for (const plan of plans) {
        for (const end of plan.ends) {
            const key = end.point.toArray().map(value => Math.round(value / WORLD_TOLERANCE)).join(',');
            const connected = junctions.get(key) ?? [];
            connected.push({plan, end});
            junctions.set(key, connected);
        }
    }
    const joints = [];
    for (const junction of junctions.values()) {
        if (junction.length < 2) continue;
        // 共点的装饰条在各自轴向补半宽，避免转角仅边缘接触。
        for (const {plan, end} of junction) plan.spec[end.localSide][plan.axis] += end.localSide === 'from' ? -plan.halfWidth : plan.halfWidth;
        const {plan: first, end: start} = junction[0];
        for (const {end} of junction.slice(1)) {
            if (start.center.distanceTo(end.center) <= WORLD_TOLERANCE) continue;
            // 不同表面的外偏移产生两条中心线时，用独立方块连起两个端点。
            const toLocal = inverse(modelMatrix(first.source.parent));
            const a = start.center.clone().applyMatrix4(toLocal);
            const b = end.center.clone().applyMatrix4(toLocal);
            const direction = b.clone().sub(a);
            const rotation = new THREE.Quaternion().setFromUnitVectors(unit(first.axis), direction.clone().normalize());
            const half = first.spec.to.map((value, axis) => axis === first.axis
                ? direction.length() / 2 + first.halfWidth / 2 : (value - first.spec.from[axis]) / 2);
            const spec = extent({...first.spec, name: `${first.spec.name}_joint_${joints.length + 1}`, rotation: angles(rotation)},
                a.add(b).multiplyScalar(0.5), half.map(value => [-value, value]));
            spec.faces = Object.fromEntries(Object.entries(first.spec.faces).map(([key, face]) => [key, {...face, uv: face.uv?.slice()}]));
            joints.push({...first, spec, edge: null});
        }
    }
    return [...plans, ...joints];
}

function prepareTrim(args) {
    const selectors = args.edges;
    const explicit = selectors?.every(item => typeof item === 'object' && !Array.isArray(item));
    const cubes = explicit ? [] : selection(args.targets ?? args.source, args.includeChildren);
    const entries = trimEdges(cubes, args);
    const base = {width: 0.2, thickness: 0.1, ...args};
    const plans = (args.layers ?? [base]).flatMap((layer, index) => {
        const options = {...base, ...layer};
        return joinTrims(entries.map(entry => trimPlan(entry, options, options.suffix ?? `_trim_${index + 1}`)));
    });
    return prepareCreatedCubes(plans, tx => {
        const created = plans.map(plan => {
            const cube = createCube(tx, plan, plan.source.parent);
            const actual = geometryFor(cube);
            const expected = geometryForSpec(plan.spec, plan.source.parent);
            requireNear(actual.worldPivot, expected.worldPivot, '包边枢轴');
            verifyVertices(actual, expected.vertices, '包边角点');
            return {...summary(cube), source: plan.source.uuid, edge: plan.edge, face: plan.face};
        });
        return {created};
    }, true);
}

function mirroredName(name) {
    const swap = word => {
        const lower = word.toLowerCase();
        const other = {left: 'right', right: 'left', l: 'r', r: 'l'}[lower];
        if (word === word.toUpperCase()) return other.toUpperCase();
        if (word[0] === word[0].toUpperCase()) return other[0].toUpperCase() + other.slice(1);
        return other;
    };
    const prefix = name.replace(/^(left|right)|^[LR](?=$|[_ .-])/i, swap);
    if (prefix !== name) return prefix;
    const token = name.replace(/(?<=[_ .-])(left|right|[lr])(?=$|[_ .-])/i, swap);
    if (token !== name) return token;
    return name.replace(/(?<=[a-z\d])(Left|Right)$|(?:LEFT|RIGHT)$/, swap);
}

function mirrorParent(parent, mapping, axis) {
    if (!(parent instanceof Group)) return 'root';
    const explicit = [parent.uuid, parent.name].find(key => mapping && Object.hasOwn(mapping, key));
    if (explicit !== undefined) return groupParent(mapping[explicit]);
    if (axis !== 0) return parent;
    const destination = mirrorParent(parent.parent, mapping, axis);
    const name = mirroredName(parent.name);
    if (name === parent.name && destination === root(parent.parent)) return parent;
    const matches = Group.all.filter(group => root(group.parent) === destination && group.name.toLowerCase() === name.toLowerCase());
    if (matches.length !== 1) {
        fail(matches.length ? 'AMBIGUOUS_PARENT' : 'MIRROR_PARENT_NOT_FOUND',
            `无法确定骨骼 ${parent.name} 的镜像父级 ${name}。请使用 parent 或 parentMap 指定。`);
    }
    return matches[0];
}

function groupParent(id) {
    if (id === 'root') return id;
    const parent = resolveNode(id);
    if (!(parent instanceof Group)) fail('INVALID_PARENT', '目标父级必须是骨骼或 root。');
    return parent;
}

function mirrorRoots(args) {
    const bounds = args.region ?? args.bounds;
    const ids = args.targets ?? (args.source === undefined ? undefined : [args.source]);
    let nodes = ids?.length ? ids.map(resolveNode)
        : [...(Cube.selected ?? []), ...(Group.multi_selected ?? [])];
    if (bounds) {
        const {min, max} = bounds;
        if (min.some((value, axis) => value > max[axis])) fail('INVALID_BOUNDS', '镜像区域的 min 必须小于或等于 max。');
        const box = new THREE.Box3(vec(min), vec(max));
        const cubes = resolveCubes(ids, {includeChildren: args.includeChildren, all: !ids?.length});
        nodes = cubes.filter(cube => geometryFor(cube).bounds.intersectsBox(box));
    }
    if (!nodes.length) fail('TARGET_NOT_FOUND', '请选择要镜像的方块、骨骼或区域。');
    const selected = new Set(nodes);
    return [...selected].filter(node => {
        if (args.includeChildren === false) return true;
        for (let parent = node.parent; parent instanceof Group; parent = parent.parent) {
            if (selected.has(parent)) return false;
        }
        return true;
    });
}

function mirrorFrame(sourceMatrix, destinationMatrix, reflection, axis) {
    const inverseDestination = inverse(destinationMatrix);
    const handedness = [1, 1, 1];
    handedness[axis] = -1;
    const matrix = inverseDestination.multiply(reflection).multiply(sourceMatrix)
        .multiply(new THREE.Matrix4().makeScale(...handedness));
    const orientation = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    const origin = new THREE.Vector3();
    matrix.decompose(origin, orientation, scale);
    const recomposed = new THREE.Matrix4().compose(origin, orientation, scale);
    if (matrix.elements.some((value, index) => Math.abs(value - recomposed.elements[index]) > WORLD_TOLERANCE)) {
        fail('UNREPRESENTABLE_TRANSFORM', '目标骨骼的组合变换会产生原生方块无法表示的剪切。');
    }
    return {origin, orientation, scale};
}

function reflectBounds(spec, axis) {
    const from = spec.from.slice();
    const to = spec.to.slice();
    const origin = spec.origin.slice();
    from[axis] = -spec.to[axis];
    to[axis] = -spec.from[axis];
    origin[axis] *= -1;
    return {...spec, from, to, origin, rotation: spec.rotation.map((angle, index) => index === axis ? angle : -angle)};
}

function reflectedFaces(spec, axis) {
    // 离线测试或兼容环境没有 Cube.flip 时，保留相同的原生面交换和 UV 翻转规则。
    const faces = {};
    for (const key of FACES) {
        const normal = FACE_AXES[key];
        const other = normal === axis ? FACES.find(face => FACE_AXES[face] === normal && FACE_SIDES[face] !== FACE_SIDES[key]) : key;
        const face = spec.faces[other];
        if (!face) continue;
        const flip = normal === 1 ? (axis === 0 ? 0 : 1) : (axis === 1 ? 1 : 0);
        const turn = (((face.rotation || 0) / 90) % 4 + 4) % 4;
        const uvAxis = (flip + turn) % 2;
        const uv = face.uv?.slice();
        if (uv) [uv[uvAxis], uv[uvAxis + 2]] = [uv[uvAxis + 2], uv[uvAxis]];
        faces[key] = {...face, uv};
    }
    return {...spec, faces, mirror_uv: spec.box_uv && axis === 0 ? !spec.mirror_uv : spec.mirror_uv};
}

function prepareMirror(args) {
    const axis = axisIndex(args.axis ?? 'x');
    const distance = args.center ?? args.plane ?? 0;
    const flip = [1, 1, 1];
    flip[axis] = -1;
    const reflection = new THREE.Matrix4().makeScale(...flip).setPosition(unit(axis, distance * 2));
    const destination = args.parent === undefined ? undefined : groupParent(args.parent);
    const nativeFlip = typeof Cube.prototype.flip === 'function';
    const boneRig = isRig();
    const plans = [];
    function visit(node, parent, toParent) {
        const name = axis === 0 ? mirroredName(node.name) : node.name;
        if (node instanceof Group) {
            const world = boneRig ? parentMatrix(node)
                : modelMatrix(node.parent).multiply(new THREE.Matrix4().makeTranslation(...node.origin));
            const {origin, orientation, scale} = mirrorFrame(world, toParent, reflection, axis);
            const spec = {name, origin: origin.toArray(), rotation: angles(orientation), scale: scale.toArray(),
                visibility: node.visibility, export: node.export, shade: node.shade, texture: node.texture};
            const pivot = new THREE.Vector3().setFromMatrixPosition(world).applyMatrix4(reflection);
            const reflectedAxes = boneRig ? flip.map((sign, index) => unit(index, sign).applyMatrix4(world).applyMatrix4(reflection)) : [];
            const plan = {node, parent, group: true, spec, worldPivot: pivot, reflectedAxes};
            plans.push(plan);
            if (args.includeChildren !== false) {
                const useAbsolute = node.getTypeBehavior?.('use_absolute_position') ?? true;
                const matrix = boneRig ? toParent.clone().multiply(new THREE.Matrix4().compose(origin, orientation, scale)) : toParent;
                if (boneRig && useAbsolute) matrix.multiply(new THREE.Matrix4().makeTranslation(...spec.origin.map(value => -value)));
                for (const child of node.children) {
                    if (child instanceof Cube || child instanceof Group) visit(child, plan, matrix);
                    else fail('UNSUPPORTED_NODE', `骨骼 ${node.name} 包含不可用方块镜像处理的 ${child.type}。`);
                }
            }
            return;
        }
        const geometry = geometryFor(node);
        const {origin, orientation, scale} = mirrorFrame(geometry.matrix, toParent, reflection, axis);
        const preserveShape = !node.rescale && scale.toArray().every(value => Math.abs(value - 1) < EPS);
        const local = preserveShape ? [vec(node.from).sub(vec(node.origin)), vec(node.to).sub(vec(node.origin))]
            : [geometry.localVertices[0].clone(), geometry.localVertices[7].clone()];
        const ranges = [0, 1, 2].map(index => {
            const a = local[index === axis ? 1 : 0].getComponent(index);
            const b = local[index === axis ? 0 : 1].getComponent(index);
            const factor = scale.getComponent(index) * (index === axis ? -1 : 1);
            return [a * factor, b * factor];
        });
        const geometrySpec = extent({...cubeSpec(node, {preserveShape}), name, rotation: angles(orientation)}, origin, ranges);
        const spec = nativeFlip ? reflectBounds(geometrySpec, axis) : reflectedFaces(geometrySpec, axis);
        const expected = geometry.vertices.map((_, index) => geometry.vertices[index ^ (1 << axis)].clone().applyMatrix4(reflection));
        const wantsIndependent = args.uvPolicy ? args.uvPolicy.independent !== false : args.uvLayout === 'independent' || args.inheritUVScale || args.uvDensity !== undefined;
        const referenceCube = wantsIndependent ? new Cube(reflectedFaces({
            ...cubeSpec(node, {preserveShape: true}), name: node.name,
            from: node.from.slice(), to: node.to.slice(), origin: node.origin.slice(), rotation: node.rotation.slice(),
        }, axis)) : node;
        if (referenceCube !== node) referenceCube.parent = node.parent;
        plans.push({node, parent, spec, referenceCube, options: args, expected, uvParent: parent.spec ?? parent,
            worldPivot: geometry.worldPivot.clone().applyMatrix4(reflection)});
    }
    for (const node of mirrorRoots(args)) {
        const parent = destination ?? mirrorParent(node.parent, args.parentMap, axis);
        visit(node, parent, modelMatrix(parent));
    }
    return prepareCreatedCubes(plans, tx => {
        const created = [];
        const groups = [];
        const objects = new Map();
        let maxError = 0;
        for (const plan of plans) {
            const parent = objects.get(plan.parent) ?? plan.parent;
            if (plan.group) {
                const group = tx.createGroup(plan.spec, parent);
                objects.set(plan, group);
                const matrix = boneRig ? parentMatrix(group) : null;
                const actual = matrix ? new THREE.Vector3().setFromMatrixPosition(matrix) : vec(group.origin).applyMatrix4(modelMatrix(parent));
                maxError = Math.max(maxError, requireNear(actual, plan.worldPivot, '镜像骨骼枢轴'));
                for (const [index, expected] of plan.reflectedAxes.entries()) {
                    maxError = Math.max(maxError, requireNear(unit(index).applyMatrix4(matrix), expected, '镜像骨骼轴向'));
                }
                groups.push({uuid: group.uuid, name: group.name, parent: parent.uuid ?? null, source: plan.node.uuid});
                continue;
            }
            // 原生 flip 负责面法线对应的 UV 翻转，在当前事务中对刚创建的方块执行。
            const cube = tx.createCube(plan.detached ?? plan.spec, parent);
            if (nativeFlip) {
                cube.flip(axis, 0, false);
                cube.name = plan.spec.name;
            }
            assertBounds(cube, cube.from, cube.to);
            const actual = geometryFor(cube);
            const error = Math.max(requireNear(actual.worldPivot, plan.worldPivot, '镜像枢轴'),
                verifyVertices(actual, plan.expected, '镜像角点'));
            maxError = Math.max(maxError, error);
            created.push({...summary(cube), source: plan.node.uuid, error});
        }
        return {axis: AXES[axis], center: distance, created, groups, maxError};
    });
}

const descriptions = {
    resize_from_anchor: ['保持锚点单侧缩放', '沿方块局部轴改变自由端尺寸，保留原枢轴和指定锚点；可保持现有面 UV 像素密度。'],
    adaptive_vertex_extrude: ['自适应顶点延展', '以实际世界顶点为铰链延展独立方块，继承截面及旋转，支持局部转角、尺寸、收尖和重叠。'],
    create_bent_cube_chain: ['创建曲折方块链', '从现有方块连续延展多个可独立参数化的方块，逐段验证世界空间接缝。'],
    create_edge_trim: ['沿边创建包边', '沿指定方块边或端面的边界生成独立包边，支持多层偏移及连续转角。'],
    create_layered_cubes: ['创建层叠方块', '沿各源方块局部法线复制一层或多层，允许调整尺寸、材质和分组。'],
    mirror_component: ['镜像建模组件', '跨世界轴平面镜像方块、骨骼树或空间区域，并验证所有世界角点。'],
};

export const modelingPreparers = {
    resize_from_anchor: prepareResize,
    adaptive_vertex_extrude: args => prepareExtrusions(args),
    create_bent_cube_chain: args => prepareExtrusions(args, args.segments),
    create_edge_trim: prepareTrim,
    create_layered_cubes: prepareLayered,
    mirror_component: prepareMirror,
};

export function modelingTools(z) {
    const number = z.number().finite();
    const vector = z.tuple([number, number, number]);
    const positive = number.positive();
    const nonnegative = number.nonnegative();
    const axis = z.union([z.enum(['x', 'y', 'z', 'local_x', 'local_y', 'local_z']), number.int().min(0).max(2)]);
    const sign = z.union([z.literal(-1), z.literal(1)]);
    const vertex = z.union([number.int().min(0).max(7), z.string().regex(/^v[0-7]$/), z.tuple([sign, sign, sign])]);
    const edge = z.union([number.int().min(0).max(11), z.string().regex(/^e(?:[0-9]|1[01])$/), z.tuple([vertex, vertex])]);
    const face = z.enum(FACES);
    const material = z.object({texture: z.string().optional(), color: number.int().nonnegative().optional()});
    const project = projectParameters(z);
    const source = {source: z.string().optional(), id: z.string().optional()};
    const targetSet = {targets: z.array(z.string()).min(1).optional(), includeChildren: z.boolean().optional()};
    const finish = {texture: z.string().optional(), color: number.int().nonnegative().optional(),
        shade: z.boolean().optional(), material: material.optional()};
    const uv = {uvPolicy: uvStylePolicySchema(z).optional(), uvLayout: z.enum(['share', 'independent']).optional().describe('共享源面的图集区域，或分配独立区域。'),
        uvPadding: nonnegative.int().optional(), copyPixels: z.boolean().optional(), inheritUVScale: z.boolean().optional(),
        uvDensity: z.union([positive, z.tuple([positive, positive])]).optional().describe('独立 UV 的物理像素密度，按面横向、纵向的每模型单位像素数。')};
    const segment = {
        vertex: vertex.optional(), corner: vertex.optional(), name: z.string().optional(),
        axis: z.union([axis, z.literal('auto')]).optional(),
        direction: z.union([z.enum(['outward', 'inward', 'positive', 'negative', '+x', '-x', '+y', '-y', '+z', '-z']), vector]).optional(),
        invert: z.boolean().optional(), pivotMode: z.enum(['vertex', 'face_center']).optional(), pivotEdge: edge.optional(),
        length: positive.optional(), width: positive.optional(), thickness: positive.optional(), taper: positive.optional(),
        rotation: vector.optional().describe('相对上一方块的局部欧拉转角，单位为度。'),
        overlap: nonnegative.optional(), maxOverlap: nonnegative.optional(),
        lockVertex: z.boolean().optional().describe('启用时严格锁定实际共用顶点，要求零轴向重叠。'),
        ...finish, ...uv,
    };
    const trim = {width: positive.optional(), thickness: positive.optional(), offset: number.optional(),
        suffix: z.string().optional(), ...finish, ...uv};
    const adjustment = {
        axis: axis.optional(), scale: z.union([positive, z.tuple([positive, positive, positive])]).optional(),
        size: z.tuple([nonnegative, nonnegative, nonnegative]).optional(), length: nonnegative.optional(),
        normal: z.union([face, vector]).optional(), offset: number.optional(), ...finish, ...uv,
    };
    const layer = {...adjustment, suffix: z.string().optional(), groupName: z.string().optional(),
        adjustments: z.array(z.object({id: z.string(), name: z.string().optional(), ...adjustment})).optional()};
    const bounds = z.object({min: vector, max: vector});
    const schemas = {
        resize_from_anchor: {
            ...source, axis: axis.optional(), amount: number,
            anchor: z.discriminatedUnion('type', [
                z.object({type: z.literal('vertex'), corner: vertex}), z.object({type: z.literal('face'), face}),
                z.object({type: z.literal('edge'), edge}), z.object({type: z.literal('side'), side: z.enum(['from', 'to'])}),
            ]).optional(),
            preserveUVScale: z.boolean().optional(),
        },
        adaptive_vertex_extrude: {...source, ...segment},
        create_bent_cube_chain: {...source, name: z.string().optional(), vertex: vertex.optional(), corner: vertex.optional(),
            segmentDefaults: z.object(segment).optional(), segments: z.array(z.object(segment)).min(1)},
        create_edge_trim: {...targetSet, source: z.string().optional(), edge: edge.optional(), face: face.optional(),
            edges: z.array(z.union([edge, z.object({cube: z.string(), edge, face: face.optional()})])).min(1).optional(),
            ...trim, layers: z.array(z.object(trim)).min(1).optional()},
        create_layered_cubes: {...targetSet, source: z.string().optional(), ...layer, layers: z.array(z.object(layer)).min(1).optional()},
        mirror_component: {...targetSet, source: z.string().optional(), axis: axis.optional(), plane: number.optional(), center: number.optional(),
            region: bounds.optional(), bounds: bounds.optional(), parent: z.string().optional(), parentMap: z.record(z.string(), z.string()).optional(), ...uv},
    };
    return Object.entries(schemas).map(([name, schema]) => {
        const [label, description] = descriptions[name];
        const parameters = z.object({...project, ...schema});
        return {name, description, parameters, execute(args = {}) {
            const input = parameters.parse(args);
            checkProject({...input, modes: ['edit']});
            const {apply, ...scope} = modelingPreparers[name](input);
            return runTransaction(label, {...scope, projectId: input.projectId, expectedRevision: input.expectedRevision,
                operation: {type: name, ...input}}, apply);
        }};
    });
}
