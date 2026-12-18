import { corners, geometryFor, geometryForSpec, modelError, resolveCubes, resolveNode } from './geometry.js';
import { closestSegments, inspectBoxPair, resolveInspectionIssue } from './relationships.js';
import { projectState } from './transaction.js';

// 方位与关系诊断一致，正面从 -Z 观察。
const DIRECTIONS = {
    front: [0, 0, -1], back: [0, 0, 1], left: [-1, 0, 0], right: [1, 0, 0],
    top: [0, 1, 0], bottom: [0, -1, 0], iso_front_left: [-1, 1, -1], iso_front_right: [1, 1, -1],
    iso_bottom_left: [-1, -1, -1],
};
const VIEW_ALIASES = { north: 'front', south: 'back', east: 'right', west: 'left', isometric: 'iso_front_right' };
const VIEW_LABELS = {
    front: '正面', back: '背面', left: '左侧', right: '右侧', top: '顶部', bottom: '底部',
    iso_front_left: '左前等轴', iso_front_right: '右前等轴', iso_bottom_left: '左下等轴', custom: '自定义',
};
const PHASE_LABELS = { before: '修改前', after: '修改后', difference: '变化', current: '' };
const DEFAULT_VIEWS = ['front', 'right', 'iso_front_right'];
const MARKERS = ['showPivot', 'showVertices', 'showEdges', 'showFaces', 'showLocalAxes', 'showNormals'];
const AXIS_COLORS = ['#ff777a', '#91ed85', '#83adff'];
const MAX_PIXELS = 32 * 1024 * 1024;
const MAX_COMPARE_PIXELS = 8 * 1024 * 1024;
const MAX_BASELINES = 2;
const BASELINES = new Map();
const PREVIEWS = new Map();
const MAX_CACHED_PIXELS = 16 * 1024 * 1024;
const MAX_CACHED_PREVIEWS = 12;
const ID_ALPHA_THRESHOLD = 0.05;
const EPSILON = 1e-6;
let renderer;

// 使用原生 BoxGeometry 槽位，临时补块的逐面 UV 与编辑器方向一致。
const BOX_FACES = [
    ['east', [7, 3, 5, 1]], ['west', [2, 6, 0, 4]], ['up', [2, 3, 6, 7]],
    ['down', [4, 5, 0, 1]], ['south', [6, 7, 4, 5]], ['north', [3, 2, 1, 0]],
];

function vector(values) {
    return new THREE.Vector3().fromArray(values);
}

function fail(message, code = 'INVALID_PREVIEW') {
    throw modelError(code, message);
}

function disposeRenderer() {
    if (!renderer) return;
    const previous = renderer;
    renderer = undefined;
    try {
        previous.dispose();
    } finally {
        previous.forceContextLoss();
        previous.domElement.width = previous.domElement.height = 1;
    }
}

export function resetPreviews() {
    BASELINES.clear();
    PREVIEWS.clear();
    disposeRenderer();
}

function getRenderer() {
    if (renderer?.getContext().isContextLost()) disposeRenderer();
    if (!renderer) {
        try {
            renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
            renderer.setPixelRatio(1);
        } catch (error) {
            disposeRenderer();
            fail(`无法初始化离屏 WebGL：${error.message}`, 'PREVIEW_WEBGL_UNAVAILABLE');
        }
    }
    return renderer;
}

function canvas2d(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) fail('无法取得用于 PNG 合成的画布。', 'PREVIEW_CANVAS_UNAVAILABLE');
    return context;
}

function png(canvas) {
    const url = canvas.toDataURL('image/png');
    if (!url.startsWith('data:image/png;base64,')) fail('画布未能生成有效 PNG。', 'PREVIEW_PNG_FAILED');
    return url;
}

function viewName(name) {
    const view = VIEW_ALIASES[name] || name;
    if (view !== 'custom' && !Object.hasOwn(DIRECTIONS, view)) fail(`未知视角 ${name}。`);
    return view;
}

function frameSettings(options, prior) {
    const framing = prior?.framing || options.framing;
    const cell = options.cellSize;
    const width = prior?.width ?? options.width ?? (typeof cell === 'number' ? cell : cell?.width) ?? framing?.width ?? 512;
    const height = prior?.height ?? options.height ?? (typeof cell === 'number' ? cell : cell?.height) ?? framing?.height ?? 512;
    const requested = options.views || (options.view ? [options.view] : null);
    const defaultViews = options.layout === 'single' ? [DEFAULT_VIEWS[0]] : DEFAULT_VIEWS;
    const views = (framing ? framing.cameras.map(camera => camera.view) : requested || defaultViews).map(viewName);
    if (!views.length || views.length > 12 || new Set(views).size !== views.length) fail('请指定 1 到 12 个互不重复的视角。');
    if (options.layout === 'single' && views.length > 1) fail('single 布局只接受一个视角，多视角单图请使用 separate。');
    if (framing && requested && JSON.stringify(requested.map(viewName)) !== JSON.stringify(views)) {
        fail('固定机位的视角和本次 views 不一致。');
    }
    if (framing && options.projection && options.projection !== framing.projection) fail('固定机位的投影和本次 projection 不一致。');
    if (framing && Math.abs(framing.aspect - width / height) > EPSILON) fail('固定机位要求使用原有画幅比例。');
    if (![width, height].every(value => Number.isInteger(value) && value >= 64 && value <= 2048)) {
        fail('单图宽高须为 64 到 2048 之间的整数。');
    }
    if (views.length * width * height > MAX_PIXELS) fail('单次渲染像素过多，请减少视角或单图尺寸。');
    return { ...options, framing, views, width, height, projection: framing?.projection || options.projection || 'orthographic' };
}

function visibleInTree(cube) {
    for (let node = cube; node && typeof node === 'object'; node = node.parent) {
        if (node.visibility === false || node.mesh?.visible === false) return false;
    }
    return true;
}

function entryForCube(cube, options, role) {
    const shapes = geometryFor(cube, { pose: options.pose, readViewport: true });
    return { cube, geometry: shapes, id: cube.uuid, name: cube.name, parent: cube.parent, role };
}

function entryForSpec({ spec, parent }, options, source, index) {
    const cube = source?.cube;
    const complete = cube ? {
        from: cube.from, to: cube.to, origin: cube.origin, rotation: cube.rotation, inflate: cube.inflate,
        stretch: cube.stretch, rescale: cube.rescale, color: cube.color, box_uv: cube.box_uv,
        mirror_uv: cube.mirror_uv, uv_offset: cube.uv_offset, ...spec,
    } : { origin: [0, 0, 0], rotation: [0, 0, 0], ...spec };
    if (!complete.from || !complete.to) fail('临时方块需要 from 和 to 坐标。');
    const resolvedParent = typeof parent === 'string' && parent !== 'root' ? resolveNode(parent) : parent;
    if (resolvedParent && resolvedParent !== 'root' && !(resolvedParent instanceof Group)) {
        fail(`临时方块的父节点 ${resolvedParent.name || resolvedParent} 必须是骨骼。`);
    }
    const bone = resolvedParent ?? cube?.parent;
    const geometry = geometryForSpec(complete, bone, { pose: options.pose });
    return {
        id: source?.id ?? complete.uuid ?? `preview-candidate-${index + 1}`, name: complete.name || source?.name || `补块 ${index + 1}`,
        cube, spec: complete, geometry, parent: bone, role: source ? 'target' : 'candidate',
    };
}

function makeEntries(cubes, settings, extra, hasBaseline) {
    const compare = Boolean(settings.compare || hasBaseline);
    const scope = settings.contextMode || settings.mode;
    const contextMode = scope === 'normal' || scope === 'all' ? 'normal' : scope === 'ghost' ? 'ghost' : 'isolate';
    const targets = [...new Set(cubes)].map(cube => entryForCube(cube, settings, 'target'));
    const selected = new Set(targets.map(target => target.id));
    const neighborCubes = settings.neighbors?.length || extra.neighborIds?.length ? resolveCubes([...(settings.neighbors || []), ...(extra.neighborIds || [])]) : [];
    if (settings.showNeighbors && !settings.neighbors?.length) {
        const focus = extra.focusPoints ? new THREE.Box3().setFromPoints(extra.focusPoints) : focusBounds(targets);
        const range = Math.max(focus.getSize(new THREE.Vector3()).length() * 0.35, 0.1);
        focus.expandByScalar(range);
        for (const cube of Cube.all) {
            if (selected.has(cube.uuid) || !visibleInTree(cube)) continue;
            const entry = entryForCube(cube, settings, 'neighbor');
            if (focus.intersectsBox(entry.geometry.bounds)) neighborCubes.push(cube);
        }
    }
    const neighbors = new Set(neighborCubes.map(cube => cube.uuid));
    const context = Cube.all.filter(cube => !selected.has(cube.uuid) && (neighbors.has(cube.uuid) ||
        (contextMode !== 'isolate' && visibleInTree(cube))))
        .map(cube => entryForCube(cube, settings, neighbors.has(cube.uuid) ? 'neighbor' : contextMode));
    const before = [...context, ...targets];
    const index = new Map(targets.map(entry => [entry.id, entry]));
    const replacements = new Map();
    for (const replacement of extra.replacements || []) {
        const id = typeof replacement.cube === 'string' ? replacement.cube : replacement.cube?.uuid;
        const source = index.get(id);
        if (!source) fail(`临时替换的源方块 ${id || '（缺少 UUID）'} 必须包含在 targets 中。`);
        if (replacements.has(id)) fail(`源方块 ${id} 有重复的临时替换。`);
        replacements.set(id, entryForSpec(replacement, settings, source, 0));
    }
    const after = before.map(entry => replacements.get(entry.id) || entry);
    const ids = new Set(after.map(entry => entry.id));
    for (const [index, candidate] of (extra.candidates || []).entries()) {
        const entry = entryForSpec(candidate, settings, null, index);
        if (ids.has(entry.id)) fail(`临时补块 UUID ${entry.id} 重复。`);
        ids.add(entry.id);
        after.push(entry);
    }
    const focus = (compare && !hasBaseline ? [...before, ...after] : after)
        .filter(entry => entry.role === 'target' || entry.role === 'candidate');
    if (!focus.length && !hasBaseline) fail('未找到预览目标，请选择方块或传入 targets。', 'NO_PREVIEW_TARGETS');
    const phases = compare ? { ...(hasBaseline ? {} : { before }), after } : { current: after };
    return { focus, phases };
}

function focusBounds(entries) {
    const bounds = new THREE.Box3();
    for (const entry of entries) bounds.union(entry.geometry.bounds);
    return bounds;
}

function orientation(direction, up) {
    const outward = vector(direction);
    if (outward.lengthSq() < EPSILON ** 2) fail('相机方向不能为零向量。');
    outward.normalize();
    const vertical = vector(up || [0, 1, 0]);
    const right = vertical.clone().cross(outward);
    if (right.lengthSq() < EPSILON ** 2) {
        if (up) fail('自定义相机的上方向不能与视线平行。');
        vertical.set(0, 0, outward.y > 0 ? 1 : -1);
        right.crossVectors(vertical, outward);
    }
    right.normalize();
    return { outward, right, vertical: outward.clone().cross(right) };
}

function fitCameras(points, center, settings) {
    const aspect = settings.width / settings.height;
    if (settings.framing) {
        for (const frame of settings.framing.cameras) orientation(frame.direction, frame.up);
        return settings.framing;
    }
    const multiplier = 1 + 2 * (settings.padding ?? 0.15);
    const projection = settings.projection;
    const cameras = settings.views.map(view => {
        const custom = view === 'custom' ? settings.customView : undefined;
        if (view === 'custom' && !custom) fail('custom 视角需要 customView。');
        const target = custom?.target ? vector(custom.target) : center;
        const offset = custom?.position ? vector(custom.position).sub(target) : undefined;
        const direction = offset?.toArray() || custom?.direction || DIRECTIONS[view] || DIRECTIONS.iso_front_right;
        const { outward, right, vertical } = orientation(direction, custom?.up);
        const fov = custom?.fov ?? settings.fov ?? 40;
        const tan = Math.tan(fov * Math.PI / 360);
        let span = 0.01;
        let distance = 0.01;
        let depth = 0.01;
        for (const point of points) {
            const relative = point.clone().sub(target);
            const projected = Math.max(Math.abs(relative.dot(right)) / aspect, Math.abs(relative.dot(vertical))) * multiplier;
            const outwardDepth = relative.dot(outward);
            span = Math.max(span, 2 * projected);
            distance = Math.max(distance, outwardDepth + projected / tan);
            depth = Math.max(depth, outwardDepth);
        }
        return {
            view, target: target.toArray(), direction: outward.toArray(), up: vertical.toArray(), fov,
            span: custom?.span ?? span, distance: offset?.length() ?? (projection === 'perspective' ? distance + 0.01 : depth + 64),
            fixed: projection === 'perspective' ? Boolean(offset) : custom?.span !== undefined,
        };
    });
    if (settings.uniformScale !== false) {
        const span = Math.max(...cameras.map(frame => frame.span));
        // 透视镜头用焦平面上的垂直可见范围统一比例，兼容不同 FOV。
        const planeSpan = Math.max(...cameras.map(frame => frame.distance * 2 * Math.tan(frame.fov * Math.PI / 360)));
        for (const frame of cameras) {
            if (frame.fixed) continue;
            frame.span = span;
            if (projection === 'perspective') frame.distance = planeSpan / (2 * Math.tan(frame.fov * Math.PI / 360));
        }
    }
    return { projection, aspect, width: settings.width, height: settings.height, cameras: cameras.map(({ fixed, ...frame }) => frame) };
}

function makeCamera(frame, framing, depthPoints) {
    const { aspect, projection } = framing;
    const { distance, span, fov } = frame;
    if (!(distance > 0) || !(span > 0) || !(fov >= 5 && fov <= 120)) fail(`视角 ${frame.view} 的机位参数无效。`);
    const { outward, vertical } = orientation(frame.direction, frame.up);
    const target = vector(frame.target);
    const position = target.clone().addScaledVector(outward, distance);
    let far = frame.far ?? distance + 64;
    let near = frame.near ?? (projection === 'orthographic' ? 0 : Math.max(0.00001, distance * 0.000001));
    const distanceFromWorldOrigin = position.dot(outward);
    for (const point of depthPoints) {
        const depth = distanceFromWorldOrigin - point.dot(outward);
        if (frame.far === undefined) far = Math.max(far, depth + 2);
        if (frame.near === undefined && projection === 'orthographic') near = Math.min(near, depth - 2);
    }
    if (far <= near || projection === 'perspective' && near <= 0) fail(`视角 ${frame.view} 的裁剪面无效。`);
    const camera = projection === 'perspective'
        ? new THREE.PerspectiveCamera(fov, aspect, near, far)
        : new THREE.OrthographicCamera(-span * aspect / 2, span * aspect / 2, span / 2, -span / 2, near, far);
    camera.position.copy(position);
    camera.up.copy(vertical);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    return camera;
}

function createResources() {
    const owned = new Set();
    const owns = resource => { owned.add(resource); return resource; };
    return {
        owns, materialCopies: new Map(), textures: new Map(), nativeGeometry: new Map(), textureVersions: new WeakMap(),
        release() { for (const resource of owned) resource.dispose(); owned.clear(); },
    };
}

function cloneTexture(texture, resources) {
    if (!resources.textures.has(texture)) {
        // 新版 Three 的 clone 会增加 Source.version，先给副本准备独立的数据源。
        let template = texture;
        if (texture.source && THREE.Source) {
            const source = new THREE.Source(texture.source.data);
            source.dataReady = texture.source.dataReady;
            template = Object.assign(Object.create(texture), { source });
        }
        const copy = resources.owns(texture.clone.call(template));
        copy.needsUpdate = true;
        resources.textureVersions.set(copy, [texture.version, texture.source?.version]);
        resources.textures.set(texture, copy);
    }
    return resources.textures.get(texture);
}

function cloneMaterial(material, resources, textureMapper) {
    const uniforms = Object.entries(material.uniforms || {});
    const textureUniforms = uniforms.filter(([, uniform]) => uniform.value?.isTexture);
    // ShaderMaterial.clone 会克隆 uniform 中的贴图；由离屏场景统一处理这些贴图。
    const source = textureUniforms.length ? Object.assign(Object.create(material), {
        uniforms: Object.fromEntries(uniforms.map(([key, uniform]) => [key, uniform.value?.isTexture ? { ...uniform, value: null } : uniform])),
    }) : material;
    const copy = resources.owns(material.clone.call(source));
    for (const [key, value] of Object.entries(material)) {
        if (value?.isTexture) copy[key] = textureMapper(value);
    }
    for (const [key, uniform] of textureUniforms) copy.uniforms[key].value = textureMapper(uniform.value);
    return copy;
}

function wrapMain(source, statements, declaration = '', originalName = 'ysmPreviewMain') {
    const original = source.replace(/void\s+main\s*\(\s*(?:void)?\s*\)/, `void ${originalName}()`);
    return `${original}\n${declaration}\nvoid main() {\n${originalName}();\n${statements}\n}`;
}

function patchMaterial(material, statements, idColor) {
    const varying = 'varying float ysmPreviewFaceValue;';
    const patch = shader => {
        if (idColor) {
            shader.uniforms.ysmPreviewId = { value: idColor };
            shader.vertexShader = wrapMain(shader.vertexShader, 'ysmPreviewFaceValue = ysmPreviewFace;',
                `attribute float ysmPreviewFace;\n${varying}`, 'ysmPreviewVertex');
        }
        shader.fragmentShader = wrapMain(shader.fragmentShader, statements,
            idColor ? `uniform vec3 ysmPreviewId;\n${varying}` : '', idColor ? 'ysmPreviewFragment' : 'ysmPreviewGhost');
    };
    if (material.isShaderMaterial) patch(material);
    else {
        material.onBeforeCompile = patch;
        material.customProgramCacheKey = () => statements;
    }
}

function copyMaterial(material, opacity, resources) {
    if (!material) return null;
    let variants = resources.materialCopies.get(material);
    if (!variants) resources.materialCopies.set(material, variants = new Map());
    if (variants.has(opacity)) return variants.get(opacity);
    const copy = cloneMaterial(material, resources, texture => cloneTexture(texture, resources));
    if (opacity < 1) {
        copy.opacity *= opacity;
        copy.transparent = true;
        copy.depthWrite = false;
        if (copy.isShaderMaterial) patchMaterial(copy, `gl_FragColor.a *= ${opacity.toFixed(6)};`);
        copy.blending = THREE.NormalBlending;
    }
    variants.set(opacity, copy);
    return copy;
}

function getTexture(face, fromSpec) {
    const ref = face?.texture;
    if (ref === null) return undefined;
    if (!fromSpec && face?.getTexture) return face.getTexture();
    const textures = typeof Texture === 'undefined' ? undefined : Texture;
    if (ref && typeof ref === 'object') return ref;
    if (typeof ref === 'string') return textures?.all.find(texture => texture.uuid === ref || texture.id === ref);
    if (typeof Format !== 'undefined' && Format.single_texture) return textures?.getDefault();
}

function faceMaterial(cube, spec, key) {
    const face = spec?.faces?.[key] || cube?.faces?.[key];
    const explicit = spec?.faces?.[key] !== undefined || spec?.texture !== undefined;
    const texture = getTexture(spec?.faces?.[key] || (spec?.texture !== undefined ? { texture: spec.texture } : face), explicit);
    return texture?.getMaterial?.() || texture?.material;
}

function fallbackMaterial(entry, opacity, resources) {
    const index = entry.spec?.color ?? entry.cube?.color;
    const material = Number.isInteger(index) && typeof Canvas !== 'undefined' && Canvas.getEmptyMaterial?.(index);
    if (material) return copyMaterial(material, opacity, resources);
    const color = typeof entry.spec?.color === 'string' ? entry.spec.color : entry.role === 'candidate' ? '#d8a967' : '#9ba9bc';
    return resources.owns(new THREE.MeshLambertMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, side: THREE.DoubleSide }));
}

function nativeGeometry(cube, resources) {
    const source = cube.mesh.geometry;
    if (resources.nativeGeometry.has(source)) return resources.nativeGeometry.get(source);
    const geometry = resources.owns(source.clone());
    const highlight = geometry.getAttribute('highlight');
    if (highlight) highlight.array.fill(0);
    resources.nativeGeometry.set(source, geometry);
    return geometry;
}

function stagedUV(spec, key, face, texture) {
    const boxSize = spec.to.map((value, axis) => value - spec.from[axis]);
    const [x, y, z] = Format.box_uv_float_size ? boxSize : boxSize.map(Math.floor);
    const [u, v] = spec.uv_offset || [0, 0];
    const faces = {
        east: [0, z, z, z + y], west: [z + x, z, 2 * z + x, z + y],
        up: [z + x, z, z, 0], down: [z + 2 * x, 0, z + x, z],
        south: [2 * z + x, z, 2 * z + 2 * x, z + y], north: [z, z, z + x, z + y],
    };
    let uv = face?.uv || [0, 0, 1, 1];
    if (spec.box_uv) {
        const mirroredKey = key === 'east' ? 'west' : key === 'west' ? 'east' : key;
        const [x0, y0, x1, y1] = faces[spec.mirror_uv ? mirroredKey : key];
        uv = spec.mirror_uv ? [u + x1, v + y0, u + x0, v + y1] : [u + x0, v + y0, u + x1, v + y1];
        const mx = Math.sign(uv[2] - uv[0]) / 64;
        const my = Math.sign(uv[3] - uv[1]) / 64;
        uv = [uv[0] + mx, uv[1] + my, uv[2] - mx, uv[3] - my];
    }
    const width = Project.getUVWidth?.(texture) || Project.texture_width || 16;
    const height = Project.getUVHeight?.(texture) || Project.texture_height || 16;
    const frameCount = texture?.frameCount || 1;
    const frame = texture?.currentFrame || 0;
    const [u0, v0, u1, v1] = [uv[0] / width, 1 - (uv[1] / height + frame) / frameCount,
        uv[2] / width, 1 - (uv[3] / height + frame) / frameCount];
    const slots = [[u0, v0], [u1, v0], [u0, v1], [u1, v1]];
    const rotations = ((Math.round((face?.rotation || 0) / 90) % 4) + 4) % 4;
    for (let i = 0; i < rotations; i++) {
        [slots[0], slots[1], slots[2], slots[3]] = [slots[2], slots[0], slots[3], slots[1]];
    }
    return slots;
}

function stagedMesh(entry, opacity, resources) {
    const { cube, spec, geometry: shape } = entry;
    const geometry = resources.owns(new THREE.BoxGeometry(1, 1, 1));
    const position = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv');
    const oldUV = cube?.mesh?.geometry?.getAttribute('uv');
    const oldFaceUV = cube && oldUV && !spec?.box_uv && spec?.texture === undefined;
    const fields = spec || cube;
    const indices = [];
    const materials = [];
    let fallback;
    geometry.clearGroups();
    for (const [index, [key, corners]] of BOX_FACES.entries()) {
        const slot = index * 4;
        const face = fields.faces?.[key] || cube?.faces?.[key];
        const faceRef = fields.faces?.[key] || (fields.texture !== undefined ? { texture: fields.texture } : face);
        const texture = getTexture(faceRef, !cube || faceRef !== cube?.faces?.[key]);
        const slots = !oldFaceUV || spec?.faces?.[key] ? stagedUV(fields, key, face, texture) : null;
        corners.forEach((corner, localSlot) => {
            const vertex = shape.localVertices[corner].clone();
            for (const [axis, bit] of [1, 2, 4].entries()) {
                if ((corner & bit) && shape.localVertices[0].getComponent(axis) === shape.localVertices[bit].getComponent(axis)) {
                    vertex.setComponent(axis, vertex.getComponent(axis) + 0.001);
                }
            }
            position.setXYZ(slot + localSlot, vertex.x, vertex.y, vertex.z);
            const [u, v] = slots ? slots[localSlot] : [oldUV.getX(slot + localSlot), oldUV.getY(slot + localSlot)];
            uv.setXY(slot + localSlot, u, v);
        });
        if (faceRef?.texture === null) continue;
        geometry.addGroup(indices.length, 6, materials.length);
        indices.push(slot, slot + 2, slot + 1, slot + 2, slot + 3, slot + 1);
        const original = faceMaterial(cube, spec, key);
        materials.push(original ? copyMaterial(original, opacity, resources) : (fallback ||= fallbackMaterial(entry, opacity, resources)));
    }
    geometry.setIndex(indices);
    geometry.setAttribute('highlight', new THREE.BufferAttribute(new Uint8Array(24), 1));
    return new THREE.Mesh(geometry, materials);
}

function meshFor(entry, settings, resources) {
    const { cube, spec, geometry, role } = entry;
    const opacity = role === 'ghost' || role === 'neighbor' ? settings.contextOpacity ?? 0.15 : 1;
    const source = cube?.mesh;
    const nativeMode = !Project.view_mode || Project.view_mode === 'textured';
    let mesh;
    if (!spec && nativeMode && source?.geometry && source.material) {
        const material = Array.isArray(source.material)
            ? source.material.map(item => copyMaterial(item, opacity, resources)) : copyMaterial(source.material, opacity, resources);
        mesh = new THREE.Mesh(nativeGeometry(cube, resources), material);
        mesh.renderOrder = source.renderOrder;
    } else {
        mesh = stagedMesh(entry, opacity, resources);
    }
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(geometry.matrix);
    mesh.visible = opacity > 0;
    return mesh;
}

function makeScene(entries, settings, resources) {
    const scene = new THREE.Scene();
    const light = new THREE.DirectionalLight(0xffffff, 1.2);
    light.position.set(-3, 8, -5);
    scene.add(light, new THREE.AmbientLight(0xffffff, 1.4));
    const models = new Map();
    for (const entry of entries) {
        const mesh = meshFor(entry, settings, resources);
        scene.add(mesh);
        models.set(entry.id, mesh);
    }
    return { scene, models, entries };
}

function markerSettings(entry, settings) {
    const overrides = (settings.annotations || []).find(item => item.cube === entry.id || item.cube === entry.name);
    if (entry.role !== 'target' && entry.role !== 'candidate' && !overrides) return {};
    const defaults = settings.mode === 'vertices' ? { showVertices: true, showPivot: true, showLocalAxes: true } : {};
    const parameters = Object.fromEntries(MARKERS.map(key => [key, overrides?.[key] ?? settings[key] ?? defaults[key] ?? false]));
    return { ...parameters, vertices: overrides?.vertices, edges: overrides?.edges, faces: overrides?.faces };
}

function resolveMarkerEntry(entries, target) {
    const exact = entries.find(entry => entry.id === target);
    if (exact) return exact;
    const named = entries.filter(entry => entry.name === target);
    if (named.length > 1) fail(`诊断目标 ${target} 重名，请使用 UUID。`);
    if (!named.length) fail(`诊断目标 ${target} 未包含在预览中。`);
    return named[0];
}

function anchorValue(anchor, entries) {
    if (Array.isArray(anchor)) return vector(anchor);
    const { geometry } = resolveMarkerEntry(entries, anchor.cube);
    if (anchor.type === 'pivot') return geometry.worldPivot.clone();
    if (anchor.type === 'vertex') {
        const result = geometry.vertices[Number(anchor.id?.slice(1))];
        if (result && /^v[0-7]$/.test(anchor.id)) return result.clone();
    } else if (anchor.type === 'edge') {
        const edge = geometry.edges.find(item => item.id === anchor.id);
        if (edge) return geometry.vertices[edge.vertices[0]].clone().lerp(geometry.vertices[edge.vertices[1]], 0.5);
    } else if (anchor.type === 'face') {
        const face = geometry.faces.find(item => item.id === anchor.id);
        if (face) return face.center.clone();
    }
    fail(`无效的几何标记 ${anchor.cube} ${anchor.id || anchor.type}。`);
}

function labelPainter(ctx, camera) {
    const { width, height } = ctx.canvas;
    const font = Math.max(10, Math.min(16, Math.floor(Math.min(width, height) / 36)));
    ctx.font = `${font}px sans-serif`;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const used = [];
    const project = point => {
        const ndc = point.clone().project(camera);
        return { x: (ndc.x + 1) * width / 2, y: (1 - ndc.y) * height / 2, z: ndc.z };
    };
    function line(from, to, color, weight = 1.2, dashed = false) {
        const a = project(from);
        const b = project(to);
        if (a.z > 1 && b.z > 1 || a.z < -1 && b.z < -1) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = weight;
        ctx.setLineDash(dashed ? [4, 3] : []);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    function point(position, color, radius = 2.6) {
        const pixel = project(position);
        if (pixel.z < -1 || pixel.z > 1) return;
        ctx.beginPath();
        ctx.arc(pixel.x, pixel.y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
    }
    function label(position, text, color) {
        const { x, y, z } = project(position);
        if (z < -1 || z > 1 || x < 0 || x > width || y < 0 || y > height) return;
        const w = ctx.measureText(text).width + 8;
        const h = font + 5;
        const offsets = [[5, -h - 3], [5, 4], [-w - 5, -h - 3], [-w - 5, 4], [-w / 2, -2 * h], [-w / 2, h + 5]];
        for (const [dx, dy] of offsets) {
            const left = x + dx;
            const top = y + dy;
            if (left < 0 || top < 0 || left + w > width || top + h > height || used.some(rect =>
                left < rect.left + rect.w && rect.left < left + w && top < rect.top + rect.h && rect.top < top + h)) continue;
            used.push({ left, top, w, h });
            ctx.fillStyle = 'rgba(20, 23, 29, 0.87)';
            ctx.fillRect(left, top, w, h);
            ctx.fillStyle = color;
            ctx.textBaseline = 'top';
            ctx.fillText(text, left + 4, top + 2);
            return;
        }
    }
    function arrow(from, to, color, text) {
        line(from, to, color, 1.7);
        const a = project(from);
        const b = project(to);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        if (b.z < -1 || b.z > 1) return;
        if (Math.hypot(b.x - a.x, b.y - a.y) > 5) {
            ctx.beginPath();
            ctx.moveTo(b.x - 6 * Math.cos(angle - 0.55), b.y - 6 * Math.sin(angle - 0.55));
            ctx.lineTo(b.x, b.y);
            ctx.lineTo(b.x - 6 * Math.cos(angle + 0.55), b.y - 6 * Math.sin(angle + 0.55));
            ctx.stroke();
        }
        if (text) label(to, text, color);
    }
    return { line, point, label, arrow, project };
}

function worldAxesGuide(ctx, camera) {
    const length = Math.max(18, Math.min(ctx.canvas.width, ctx.canvas.height) * 0.075);
    const x = length + 10;
    const y = ctx.canvas.height - length - 10;
    const inverse = camera.quaternion.clone().invert();
    ctx.fillStyle = 'rgba(20, 23, 29, 0.72)';
    ctx.beginPath();
    ctx.arc(x, y, length + 5, 0, 2 * Math.PI);
    ctx.fill();
    AXIS_COLORS.forEach((color, index) => {
        const direction = new THREE.Vector3().setComponent(index, 1).applyQuaternion(inverse);
        const endX = x + direction.x * length;
        const endY = y - direction.y * length;
        ctx.strokeStyle = ctx.fillStyle = color;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.textBaseline = 'middle';
        ctx.fillText('XYZ'[index], endX + 2, endY - 2);
    });
}

function drawAnnotations(ctx, camera, entries, settings, frame, points) {
    const draw = labelPainter(ctx, camera);
    for (const entry of entries) {
        const { geometry, role } = entry;
        const markers = markerSettings(entry, settings);
        const isTarget = role === 'target' || role === 'candidate';
        const wireframe = settings.mode === 'wireframe' || settings.wireframe;
        const highlighted = isTarget && (settings.highlight || settings.mode === 'highlight');
        if (!highlighted && !wireframe && role !== 'neighbor' && !Object.values(markers).some(Boolean)) continue;
        const edgeColor = highlighted ? '#ffdc78' : role === 'neighbor' ? '#8babb8' : '#8cdcff';
        const length = Math.max(Math.min(geometry.dimensions.length() * 0.33, frame.span * 0.2), frame.span * 0.045);
        for (const edge of geometry.edges) {
            const [a, b] = edge.vertices.map(index => geometry.vertices[index]);
            const named = (markers.showEdges || markers.edges) && (!markers.edges || markers.edges.includes(edge.id));
            if (named || highlighted || wireframe || role === 'neighbor') draw.line(a, b, edgeColor, highlighted ? 2 : 1.2, role === 'neighbor');
            if (named) draw.label(a.clone().lerp(b, 0.5), edge.id, edgeColor);
        }
        if (markers.showPivot) {
            draw.point(geometry.worldPivot, '#ff81dc', 4);
            draw.label(geometry.worldPivot, '枢轴', '#ffb7e9');
        }
        if (markers.showLocalAxes) {
            geometry.axes.forEach((axis, index) => draw.arrow(geometry.worldPivot,
                geometry.worldPivot.clone().addScaledVector(axis, length), AXIS_COLORS[index], `局部 ${'XYZ'[index]}`));
        }
        for (const face of geometry.faces) {
            if (markers.faces && !markers.faces.includes(face.id)) continue;
            if (markers.showFaces || markers.faces) draw.label(face.center, face.id, '#cfd6ff');
            if (markers.showNormals && (face.area ?? 1) > EPSILON) {
                draw.arrow(face.center, face.center.clone().addScaledVector(face.normal, length * 0.7), '#b7efff');
            }
        }
        if (markers.showVertices || markers.vertices) {
            for (const [index, vertex] of geometry.vertices.entries()) {
                const id = `v${index}`;
                if (markers.vertices && !markers.vertices.includes(id)) continue;
                draw.point(vertex, '#f9e49e');
                draw.label(vertex, id, '#fff0bb');
            }
        }
        if (role === 'neighbor') draw.label(geometry.center, entry.name, '#b2d3df');
    }
    if (settings.showWorldAxes) {
        const origin = vector(settings.worldOrigin || [0, 0, 0]);
        const pixel = draw.project(origin);
        if (pixel.x < 8 || pixel.x > ctx.canvas.width - 8 || pixel.y < 8 || pixel.y > ctx.canvas.height - 8 || Math.abs(pixel.z) > 1) {
            worldAxesGuide(ctx, camera);
        } else {
            AXIS_COLORS.forEach((color, index) => {
                const to = origin.clone().setComponent(index, origin.getComponent(index) + frame.span * 0.13);
                draw.arrow(origin, to, color, `世界 ${'XYZ'[index]}`);
            });
        }
    }
    for (const marker of points || []) {
        if (!marker.position?.length) continue;
        const position = vector(marker.position);
        const color = marker.color || '#ffac72';
        draw.point(position, color, 4.3);
        if (marker.label) draw.label(position, marker.label, color);
    }
    for (const measurement of settings.measurements || []) {
        const a = vector(measurement.from);
        const b = vector(measurement.to);
        const color = measurement.color || '#ffc268';
        draw.line(a, b, color, 2, true);
        draw.point(a, color, 3.3);
        draw.point(b, color, 3.3);
        const length = Number(measurement.distance.toFixed(5));
        draw.label(a.clone().lerp(b, 0.5), measurement.label ? `${measurement.label} ${length}` : String(length), color);
    }
}

function collectMeasurements(entries, settings, relationships) {
    const requests = settings.nearestContacts;
    const targets = entries.filter(entry => entry.role === 'target' || entry.role === 'candidate' || entry.role === 'neighbor');
    const automatic = targets.length >= 2 ? [{ a: targets[0].id, b: targets[1].id }] : [];
    const pairs = requests === true ? automatic : requests || [];
    const contacts = pairs.filter(({ a, b }) => !settings.beforeId || [a, b].every(id => entries.some(entry => entry.id === id || entry.name === id)))
        .map(({ a, b, type = 'face' }) => {
            const first = resolveMarkerEntry(entries, a);
            const second = resolveMarkerEntry(entries, b);
            if (first === second) fail('最近接触点需要两个不同的方块。');
            const pair = inspectBoxPair(first.geometry, second.geometry, {
                includeFaceDistances: false, includeCoplanar: false, includeIntersection: false,
                includeNearestVertices: type === 'vertex', includeNearestEdges: type === 'edge', maxGap: 0,
            });
            return { cubes: [first.id, second.id], type,
                ...(type === 'vertex' ? pair.nearestVertexPair : type === 'edge' ? pair.nearestEdgePair : pair.nearestFacePair) };
        });
    for (const pair of relationships || []) {
        const closest = pair.nearestFacePair || pair.nearestEdgePair || pair.nearestVertexPair;
        if (closest) contacts.push({ cubes: pair.cubeIds, ...closest });
    }
    const lines = contacts.filter(contact => contact.pointA && contact.pointB).map(contact => ({
        from: contact.pointA, to: contact.pointB, label: `最近 ${contact.a}–${contact.b}`, color: '#ffb486',
    }));
    const measurements = [];
    for (const measurement of [...(settings.measurements || []), ...lines]) {
        if ((settings.beforeId || settings.compare) && [measurement.from, measurement.to].some(anchor =>
            !Array.isArray(anchor) && !entries.some(entry => anchor.cube === entry.id || anchor.cube === entry.name))) continue;
        const from = anchorValue(measurement.from, entries);
        const to = anchorValue(measurement.to, entries);
        measurements.push({ ...measurement, from: from.toArray(), to: to.toArray(), distance: from.distanceTo(to) });
    }
    return { contacts, measurements };
}

function buildIdPass(stage, resources) {
    const materials = new Map();
    const ids = [null];
    const metadata = new Map();
    for (const entry of stage.entries) {
        const mesh = stage.models.get(entry.id);
        metadata.set(entry.id, {
            cubeId: entry.id, cubeName: entry.name, boneId: entry.parent?.uuid ?? null,
            boneName: entry.parent?.name ?? null, role: entry.role,
        });
        if (entry.role === 'ghost' || entry.role === 'neighbor' || !mesh.visible) {
            materials.set(mesh, null);
            continue;
        }
        const index = ids.push(entry.id) - 1;
        if (index > 0xffffff) fail('方块数量超过可见性分析的上限。');
        const geometry = mesh.geometry;
        if (!geometry.getAttribute('ysmPreviewFace')) {
            // 原生 Cube 和补块都使用 BoxGeometry 的 24 个位置槽。禁用面只会从索引中移除。
            const count = geometry.getAttribute('position').count;
            const values = Float32Array.from({ length: count }, (_, slot) => count === 24 ? (1 + Math.floor(slot / 4)) / 255 : 0);
            geometry.setAttribute('ysmPreviewFace', new THREE.BufferAttribute(values, 1));
        }
        const color = new THREE.Vector3(index & 255, (index >>> 8) & 255, (index >>> 16) & 255).multiplyScalar(1 / 255);
        const copies = new Map();
        const wrap = original => {
            if (!original) return original;
            if (copies.has(original)) return copies.get(original);
            const copy = cloneMaterial(original, resources, texture => texture);
            copy.blending = THREE.NoBlending;
            copy.depthTest = copy.depthWrite = true;
            copy.transparent = false;
            copy.toneMapped = copy.dithering = copy.premultipliedAlpha = false;
            patchMaterial(copy, `if (gl_FragColor.a < ${ID_ALPHA_THRESHOLD}) discard;
                gl_FragColor = vec4(ysmPreviewId, ysmPreviewFaceValue);`, color);
            copies.set(original, copy);
            return copy;
        };
        materials.set(mesh, Array.isArray(mesh.material) ? mesh.material.map(wrap) : wrap(mesh.material));
    }
    return { ids, materials, metadata };
}

function idPixels(engine, stage, target, camera, only) {
    const originals = [];
    const gl = engine.getContext();
    const dither = gl.isEnabled(gl.DITHER);
    const { width, height } = target;
    const pixels = new Uint8Array(width * height * 4);
    try {
        for (const [mesh, material] of stage.pass.materials) {
            originals.push([mesh, mesh.material, mesh.visible]);
            if (material && (!only || only === mesh)) mesh.material = material;
            else mesh.visible = false;
        }
        gl.disable(gl.DITHER);
        engine.setClearColor(0, 0);
        engine.setRenderTarget(target);
        engine.clear();
        engine.render(stage.scene, camera);
        engine.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    } finally {
        if (dither) gl.enable(gl.DITHER);
        engine.setRenderTarget(null);
        for (const [mesh, material, visible] of originals) {
            mesh.material = material;
            mesh.visible = visible;
        }
    }
    return pixels;
}

function objectNumber(mask, offset) {
    return mask[offset] | mask[offset + 1] << 8 | mask[offset + 2] << 16;
}

function pixelOffset(frame, x, y) {
    return 4 * (x + (frame.height - y - 1) * frame.width);
}

function pixelObject(frame, x, y) {
    return frame.ids[objectNumber(frame.mask, pixelOffset(frame, x, y))];
}

function pixelFace(frame, x, y) {
    return frame.mask[pixelOffset(frame, x, y) + 3] - 1;
}

function summarizePixel(region, x, y) {
    region.pixels++;
    if (!region.bounds) region.bounds = [x, y, x, y];
    else {
        const bounds = region.bounds;
        bounds[0] = Math.min(x, bounds[0]);
        bounds[1] = Math.min(y, bounds[1]);
        bounds[2] = Math.max(x, bounds[2]);
        bounds[3] = Math.max(y, bounds[3]);
    }
}

function objectVisibility(frame, stage, engine, target, camera, settings) {
    const areas = frame.ids.map(() => ({ pixels: 0, bounds: null }));
    const { width, height, mask } = frame;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const id = objectNumber(mask, pixelOffset(frame, x, y));
            if (id) summarizePixel(areas[id], x, y);
        }
    }
    const byCube = frame.ids.slice(1).map((id, index) => {
        const { pixels, bounds } = areas[index + 1];
        return { ...stage.pass.metadata.get(id), visiblePixels: pixels, bounds, viewportFraction: pixels / (width * height) };
    });
    const occlusionTargets = new Set(settings.occlusionTargets || []);
    for (const cube of byCube) {
        if (!occlusionTargets.has(cube.cubeId)) continue;
        const alone = idPixels(engine, stage, target, camera, stage.models.get(cube.cubeId));
        let projectedPixels = 0;
        const counts = new Map();
        for (let i = 0; i < alone.length; i += 4) {
            if (!objectNumber(alone, i)) continue;
            projectedPixels++;
            const front = frame.ids[objectNumber(mask, i)];
            if (front && front !== cube.cubeId) counts.set(front, (counts.get(front) || 0) + 1);
        }
        Object.assign(cube, {
            projectedPixels, visibleFraction: projectedPixels ? cube.visiblePixels / projectedPixels : null,
            occludedBy: [...counts].sort((a, b) => b[1] - a[1]).map(([cubeId, pixels]) => ({ cubeId, pixels })),
        });
    }
    return { cubes: byCube, excludedCubeIds: [...stage.pass.metadata.keys()].filter(id => !stage.pass.materials.get(stage.models.get(id))) };
}

function pickGeometrySnapshot(stage) {
    const snapshots = new Map();
    for (const entry of stage.entries) {
        const mesh = stage.models.get(entry.id);
        if (!stage.pass.materials.get(mesh)) continue;
        const position = mesh.geometry.getAttribute('position');
        const faceSlots = position.count === 24 ? Array.from({ length: 24 }, (_, index) =>
            new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrix)) : [];
        snapshots.set(entry.id, { ...stage.pass.metadata.get(entry.id), faceSlots,
            vertices: entry.geometry.renderVertices || entry.geometry.vertices, edges: entry.geometry.edges });
    }
    return snapshots;
}

function signatures(entries, models, resources) {
    return new Map(entries.map(entry => {
        const mesh = models.get(entry.id);
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const maps = materials.map(material => {
            const textures = Object.values(material?.uniforms || {}).map(uniform => uniform.value).filter(value => value?.isTexture);
            if (!textures.length && material?.map) textures.push(material.map);
            return textures.map(map => [map.name, resources.textureVersions.get(map)]);
        });
        const uv = mesh.geometry.getAttribute('uv');
        return [entry.id, {
            geometry: JSON.stringify([entry.parent?.uuid, entry.geometry.vertices.map(point => point.toArray()),
                entry.geometry.worldPivot.toArray(), entry.geometry.axes.map(axis => axis.toArray())]),
            appearance: JSON.stringify([
                entry.name, entry.role,
                Object.entries(entry.spec?.faces || entry.cube?.faces || {}).map(([key, face]) => [key, face?.texture, face?.rotation, face?.uv]),
                entry.spec?.color ?? entry.cube?.color, entry.spec?.texture, maps, uv?.array && [...uv.array],
                mesh.geometry.index?.array && [...mesh.geometry.index.array],
            ]),
        }];
    }));
}

const DIFFERENCE_COLORS = {
    image: [255, 213, 94], silhouetteAdded: [88, 222, 154], silhouetteRemoved: [255, 100, 127],
    newlyOccluded: [198, 134, 255], newlyExposed: [90, 191, 255],
};

// 从无抗锯齿的 Object ID 读回判断封闭孔洞，以及两侧由不同方块界定的窄开缝。
function gapMask(labels, width, height, maxSpan) {
    const regions = new Uint8Array(labels.length);
    const queue = new Uint32Array(labels.length);
    let length = 0;
    const visit = index => {
        if (!labels[index] && !regions[index]) {
            regions[index] = 1;
            queue[length++] = index;
        }
    };
    for (let x = 0; x < width; x++) {
        visit(x);
        visit(labels.length - width + x);
    }
    for (let y = 1; y < height - 1; y++) {
        visit(y * width);
        visit((y + 1) * width - 1);
    }
    for (let head = 0; head < length; head++) {
        const index = queue[head];
        const x = index % width;
        if (x > 0) visit(index - 1);
        if (x + 1 < width) visit(index + 1);
        if (index >= width) visit(index - width);
        if (index + width < labels.length) visit(index + width);
    }
    for (let index = 0; index < labels.length; index++) {
        if (!labels[index] && !regions[index]) regions[index] = 2;
    }
    const scan = (x, y, dx, dy) => {
        let owner = 0;
        let previous = 0;
        const step = dy * width + dx;
        for (; x >= 0 && x < width && y < height; x += dx, y += dy) {
            const index = y * width + x;
            if (!labels[index]) continue;
            if (owner && labels[index] !== owner && Math.abs(index - previous) <= (maxSpan + 1) * step) {
                for (let gap = previous + step; gap < index; gap += step) {
                    if (regions[gap] === 1) regions[gap] = 3;
                }
            }
            previous = index;
            owner = labels[index];
        }
    };
    for (let x = 0; x < width; x++) {
        scan(x, 0, 0, 1);
        scan(x, 0, 1, 1);
        scan(x, 0, -1, 1);
    }
    for (let y = 0; y < height; y++) scan(0, y, 1, 0);
    for (let y = 1; y < height; y++) {
        scan(0, y, 1, 1);
        scan(width - 1, y, -1, 1);
    }
    return regions;
}

function thinContour(labels, width, height) {
    // 3×3 开运算留下轮廓上窄于这个核的部分。贴近画幅边缘的截断形状不参与判断。
    const core = new Uint8Array(labels.length);
    const thin = new Uint8Array(labels.length);
    const offsets = [-width - 1, -width, -width + 1, -1, 0, 1, width - 1, width, width + 1];
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const index = y * width + x;
            if (labels[index] && offsets.every(offset => labels[index + offset])) core[index] = 1;
        }
    }
    for (let y = 2; y < height - 2; y++) {
        for (let x = 2; x < width - 2; x++) {
            const index = y * width + x;
            if (labels[index] && offsets.every(offset => !core[index + offset])) thin[index] = 1;
        }
    }
    return thin;
}

function frameLabels(frame) {
    const labels = new Uint32Array(frame.width * frame.height);
    for (let y = 0; y < frame.height; y++) {
        for (let x = 0; x < frame.width; x++) labels[y * frame.width + x] = objectNumber(frame.mask, pixelOffset(frame, x, y));
    }
    return labels;
}

function compareSilhouette(before, after, maxGapPixels) {
    const { width, height } = after;
    const previous = frameLabels(before);
    const current = frameLabels(after);
    const gapsBefore = gapMask(previous, width, height, maxGapPixels);
    const gapsAfter = gapMask(current, width, height, maxGapPixels);
    const thinBefore = thinContour(previous, width, height);
    const thinAfter = thinContour(current, width, height);
    const region = () => ({ pixels: 0, bounds: null });
    const gapAreas = { before: region(), after: region(), remaining: region(), filled: region(), new: region(), newlyUncovered: region() };
    const gapKinds = { before: { enclosed: 0, openSeam: 0 }, after: { enclosed: 0, openSeam: 0 } };
    const gone = new Map();
    const emerged = new Map();
    const addContour = (map, id, x, y) => {
        if (!map.has(id)) map.set(id, { cubeId: id, ...region() });
        summarizePixel(map.get(id), x, y);
    };
    for (let index = 0; index < current.length; index++) {
        const x = index % width;
        const y = Math.floor(index / width);
        const wasGap = gapsBefore[index] >= 2;
        const isGap = gapsAfter[index] >= 2;
        if (wasGap) {
            summarizePixel(gapAreas.before, x, y);
            gapKinds.before[gapsBefore[index] === 2 ? 'enclosed' : 'openSeam']++;
        }
        if (isGap) {
            summarizePixel(gapAreas.after, x, y);
            gapKinds.after[gapsAfter[index] === 2 ? 'enclosed' : 'openSeam']++;
        }
        if (wasGap && isGap) summarizePixel(gapAreas.remaining, x, y);
        if (wasGap && current[index]) summarizePixel(gapAreas.filled, x, y);
        if (isGap && !wasGap) summarizePixel(gapAreas.new, x, y);
        if (isGap && previous[index]) summarizePixel(gapAreas.newlyUncovered, x, y);
        if (thinBefore[index] && !current[index]) addContour(gone, before.ids[previous[index]], x, y);
        if (thinAfter[index] && !previous[index]) addContour(emerged, after.ids[current[index]], x, y);
    }
    return { gaps: { ...gapAreas, kinds: gapKinds }, thinContourRemoved: [...gone.values()], thinContourAdded: [...emerged.values()] };
}

function diffFrame(before, after, width, height, changed, affected, tolerance) {
    const ctx = canvas2d(width, height);
    const overlay = ctx.createImageData(width, height);
    const summaries = Object.fromEntries(Object.keys(DIFFERENCE_COLORS).map(key => [key, { pixels: 0, bounds: null }]));
    function mark(key, x, y, index, display = true) {
        summarizePixel(summaries[key], x, y);
        if (display) {
            const [r, g, b] = DIFFERENCE_COLORS[key];
            overlay.data[index] = r;
            overlay.data[index + 1] = g;
            overlay.data[index + 2] = b;
            overlay.data[index + 3] = 235;
        }
    }
    const exposedByCube = new Map();
    const changedFacesByCube = new Map();
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const index = 4 * (x + y * width);
            const oldId = pixelObject(before, x, y);
            const newId = pixelObject(after, x, y);
            const alphaBefore = before.rgba[index + 3];
            const alphaAfter = after.rgba[index + 3];
            let delta = Math.abs(alphaBefore - alphaAfter);
            for (let channel = 0; channel < 3; channel++) {
                delta = Math.max(delta, Math.abs(before.rgba[index + channel] * alphaBefore - after.rgba[index + channel] * alphaAfter) / 255);
            }
            if (delta > tolerance) mark('image', x, y, index);
            if (oldId !== newId) {
                if (newId) {
                    if (!exposedByCube.has(newId)) exposedByCube.set(newId, { cubeId: newId, pixels: 0, bounds: null });
                    summarizePixel(exposedByCube.get(newId), x, y);
                }
                if (!oldId) mark('silhouetteAdded', x, y, index);
                else if (!newId) mark('silhouetteRemoved', x, y, index);
                else {
                    const occluded = changed.has(newId) || !changed.has(oldId);
                    const exposed = changed.has(oldId) || !changed.has(newId);
                    if (occluded) mark('newlyOccluded', x, y, index);
                    if (exposed) mark('newlyExposed', x, y, index, !occluded || (x + y) % 2 === 0);
                }
            }
            const faceChanged = oldId && newId === oldId && pixelFace(before, x, y) !== pixelFace(after, x, y);
            if (faceChanged) {
                if (!changedFacesByCube.has(newId)) changedFacesByCube.set(newId, { cubeId: newId, pixels: 0, bounds: null });
                summarizePixel(changedFacesByCube.get(newId), x, y);
            }
            if (oldId !== newId || faceChanged || delta > tolerance) {
                if (oldId) affected.add(oldId);
                if (newId) affected.add(newId);
            }
        }
    }
    ctx.putImageData(overlay, 0, 0);
    return { context: ctx, summaries, exposedByCube: [...exposedByCube.values()], changedFacesByCube: [...changedFacesByCube.values()] };
}

function buildMontage(frames, settings) {
    if (frames.length === 1 || settings.layout === 'separate' || settings.layout === 'single') {
        const first = frames[0];
        return { image: first.image, width: first.width, height: first.height };
    }
    const columns = Math.min(settings.columns || 3, frames.length);
    const rows = Math.ceil(frames.length / columns);
    const labelHeight = Math.max(20, Math.min(32, Math.floor(settings.height / 16)));
    const width = columns * settings.width;
    const height = rows * (settings.height + labelHeight);
    if (width > 8192 || height > 8192 || width * height > MAX_PIXELS) {
        fail('拼图尺寸过大，请减少列数、视角或单格大小，或使用 separate。');
    }
    const context = canvas2d(width, height);
    context.font = `${Math.floor(labelHeight * 0.52)}px sans-serif`;
    context.textBaseline = 'middle';
    for (const [index, frame] of frames.entries()) {
        const x = index % columns * settings.width;
        const y = Math.floor(index / columns) * (settings.height + labelHeight);
        context.drawImage(frame.context.canvas, x, y + labelHeight);
        context.fillStyle = 'rgba(26, 29, 36, 0.95)';
        context.fillRect(x, y, settings.width, labelHeight);
        context.fillStyle = '#ecf0f5';
        context.fillText(`${VIEW_LABELS[frame.view]}${PHASE_LABELS[frame.phase] ? ` · ${PHASE_LABELS[frame.phase]}` : ''}`, x + 8, y + labelHeight / 2);
    }
    return { image: png(context.canvas), width, height, montageCells: frames.map(({ view, phase }, index) => ({
        view, phase, x: index % columns * settings.width, y: Math.floor(index / columns) * (settings.height + labelHeight) + labelHeight,
        width: settings.width, height: settings.height,
    })) };
}

function storeBaseline(data) {
    if (BASELINES.size >= MAX_BASELINES) BASELINES.delete(BASELINES.keys().next().value);
    const id = `preview-before-${THREE.MathUtils.generateUUID()}`;
    BASELINES.set(id, data);
    return id;
}

function storePreview(frames, metadata) {
    const captured = frames.filter(frame => frame.mask).map(({ view, phase, width, height, camera, mask, ids, geometry, revision }) =>
        ({ view, phase, width, height, camera, mask, ids, geometry, revision }));
    const pixels = captured.reduce((sum, frame) => sum + frame.width * frame.height, 0);
    let retained = [...PREVIEWS.values()].reduce((sum, preview) => sum + preview.pixels, 0);
    while (PREVIEWS.size >= MAX_CACHED_PREVIEWS || retained + pixels > MAX_CACHED_PIXELS) {
        const oldest = PREVIEWS.keys().next().value;
        retained -= PREVIEWS.get(oldest).pixels;
        PREVIEWS.delete(oldest);
    }
    const id = `preview-${THREE.MathUtils.generateUUID()}`;
    PREVIEWS.set(id, { ...metadata, project: Project, pixels, frames: captured });
    return id;
}

function readPreview(id) {
    const preview = PREVIEWS.get(id);
    if (!preview || typeof Project === 'undefined' || preview.project !== Project) {
        fail('找不到当前工程的像素快照。请用插件重新取景并使用新返回的 previewId。', 'PREVIEW_NOT_FOUND');
    }
    return preview;
}

function nearbyPixels(frame, [x, y], radius) {
    const nearby = new Map();
    for (let row = Math.max(0, y - radius); row <= Math.min(frame.height - 1, y + radius); row++) {
        for (let column = Math.max(0, x - radius); column <= Math.min(frame.width - 1, x + radius); column++) {
            const distanceSquared = (x - column) ** 2 + (y - row) ** 2;
            if (distanceSquared > radius ** 2) continue;
            const id = pixelObject(frame, column, row);
            if (!id) continue;
            if (!nearby.has(id)) nearby.set(id, { cubeId: id, pixels: 0, pixel: [column, row], distanceSquared });
            const hit = nearby.get(id);
            hit.pixels++;
            if (distanceSquared < hit.distanceSquared) Object.assign(hit, { pixel: [column, row], distanceSquared });
        }
    }
    return [...nearby.values()].sort((a, b) => a.distanceSquared - b.distanceSquared || b.pixels - a.pixels);
}

function pickGeometry({ previewId, view, pixel, phase, radius = 0 }) {
    const preview = readPreview(previewId);
    view = viewName(view);
    phase ??= preview.frames.some(frame => frame.phase === 'after') ? 'after' : 'current';
    const frame = preview.frames.find(item => item.view === view && item.phase === phase);
    if (!frame) fail(`像素快照中没有 ${view} 的 ${phase} 图像。`, 'PREVIEW_FRAME_NOT_FOUND');
    const [x, y] = pixel;
    if (x < 0 || x >= frame.width || y < 0 || y >= frame.height) fail('像素超出指定视角单图的范围。', 'PREVIEW_PIXEL_OUT_OF_BOUNDS');
    const [hit, ...neighbors] = nearbyPixels(frame, pixel, radius);
    const result = { previewId, view, phase, pixel, capturedRevision: frame.revision ?? preview.revision,
        currentRevision: projectState().revision, method: 'object_id_pixel', status: hit ? 'hit' : 'background' };
    if (!hit) return { ...result, nearbyCubes: [] };
    const [hitX, hitY] = hit.pixel;
    const shape = frame.geometry.get(hit.cubeId);
    const faceIndex = pixelFace(frame, hitX, hitY);
    const face = BOX_FACES[faceIndex]?.[0] ?? null;
    let worldPosition = null;
    let nearestVertex = null;
    let nearestEdge = null;
    if (face && shape.faceSlots.length) {
        const offset = 4 * faceIndex;
        const [a, b, c, d] = shape.faceSlots.slice(offset, offset + 4);
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2((hitX + 0.5) / frame.width * 2 - 1, 1 - (hitY + 0.5) / frame.height * 2), frame.camera);
        const ray = raycaster.ray;
        const point = ray.intersectTriangle(a, c, b, false, new THREE.Vector3()) || ray.intersectTriangle(c, d, b, false, new THREE.Vector3());
        if (point) {
            worldPosition = point.toArray();
            const vertexId = shape.vertices.reduce((best, vertex, index) => vertex.distanceToSquared(point) <
                shape.vertices[best].distanceToSquared(point) ? index : best, 0);
            nearestVertex = `v${vertexId}`;
            let edgeDistance = Infinity;
            for (const edge of shape.edges) {
                const [start, end] = edge.vertices.map(index => shape.vertices[index]);
                const { distance } = closestSegments(point, point, start, end);
                if (distance < edgeDistance) {
                    nearestEdge = edge.id;
                    edgeDistance = distance;
                }
            }
        }
    }
    return { ...result, cubeId: hit.cubeId, cubeName: shape.cubeName, boneName: shape.boneName, boneId: shape.boneId,
        role: shape.role, hitPixel: hit.pixel, exactPixel: hit.distanceSquared === 0, face, worldPosition, nearestVertex, nearestEdge,
        nearbyCubes: neighbors.map(({ cubeId, pixels, pixel, distanceSquared }) => ({ cubeId, cubeName: frame.geometry.get(cubeId)?.cubeName,
            pixels, pixel, distancePixels: Math.sqrt(distanceSquared) })) };
}

function projectPixel(frame, position) {
    const point = vector(position).project(frame.camera);
    const x = Math.floor((point.x + 1) * frame.width / 2);
    const y = Math.floor((1 - point.y) * frame.height / 2);
    return Math.abs(point.z) <= 1 && x >= 0 && x < frame.width && y >= 0 && y < frame.height ? [x, y] : null;
}

export function attributeIssuesToPreview(issues, previewId) {
    const preview = readPreview(previewId);
    return issues.map(issue => {
        const primary = issue.attribution.primaryCubeIds;
        const witness = issue.evidence.crossingPosition
            ? vector(issue.evidence.crossingPosition).lerp(vector(issue.worldPosition), 0.84).toArray() : issue.worldPosition;
        const phase = preview.frames.some(frame => frame.phase === 'current') ? 'current' : 'after';
        const views = preview.frames.filter(frame => frame.phase === phase).map(frame => {
            const pixel = projectPixel(frame, witness);
            if (!pixel) return { view: frame.view, status: 'out_of_frame' };
            const owner = pixelObject(frame, ...pixel) ?? null;
            const nearby = nearbyPixels(frame, pixel, 4);
            const supporting = nearby.filter(hit => primary.includes(hit.cubeId));
            let status = supporting.length ? 'source_pixels_near_witness' : 'source_pixels_not_observed';
            if (issue.type === 'gap' || issue.type === 'possibly_detached') {
                const endpoints = [issue.evidence.point ?? issue.evidence.pointA, issue.evidence.pointB];
                const bounded = endpoints.every((point, index) => {
                    const probe = point && projectPixel(frame, point);
                    return probe && nearbyPixels(frame, probe, 4).some(hit => hit.cubeId === issue.cubeIds[index]);
                });
                status = owner ? 'witness_pixel_occupied' : bounded ? 'background_between_source_pixels' : 'background_at_witness';
            }
            return { view: frame.view, pixel, ownerCubeId: owner, ownerFace: BOX_FACES[pixelFace(frame, ...pixel)]?.[0] ?? null, status,
                nearbyCubes: nearby.map(({ cubeId, pixels, pixel: hit }) =>
                    ({ cubeId, pixels, pixel: hit, face: BOX_FACES[pixelFace(frame, ...hit)]?.[0] ?? null })) };
        });
        return { ...issue, pixelEvidence: { method: 'object_id_pixels_near_projected_witness', previewId, phase, views } };
    });
}

/** 只读渲染。候选和替换项以 { spec, parent } 传入，替换项另带源 cube 或 UUID。 */
export function renderComponent(cubes, options = {}, extra = {}) {
    if (typeof Project === 'undefined' || !Project) fail('请先在 Blockbench 中打开一个模型。', 'NO_ACTIVE_PROJECT');
    const baseline = options.beforeId && BASELINES.get(options.beforeId);
    if (options.beforeId && (!baseline || baseline.project !== Project)) {
        fail('找不到当前工程的对比基准，请重新调用 preview_component 并开启 captureBefore。', 'PREVIEW_BASELINE_NOT_FOUND');
    }
    if (baseline && options.captureBefore) fail('对比已有基准时不能同时保存新的修改前基准。');
    if (options.compare && options.captureBefore) fail('请先保存基准，再请求前后对比。');
    const settings = frameSettings({ ...baseline?.options, ...options }, baseline);
    const compare = Boolean(baseline || settings.compare);
    const differences = compare && settings.differences === true;
    const needsColor = differences || Boolean(settings.captureBefore);
    const wireframe = settings.mode === 'wireframe' || settings.wireframe === true;
    const pixelsPerPhase = settings.views.length * settings.width * settings.height;
    const capturePick = Boolean(settings.objectIds) && !wireframe && pixelsPerPhase <= MAX_COMPARE_PIXELS;
    const needsMask = needsColor || capturePick || Boolean(settings.occlusionTargets?.length);
    if ((needsMask || settings.objectIds === true) && pixelsPerPhase > MAX_COMPARE_PIXELS) {
        fail('像素证据的图幅过大，请减少视角或单图尺寸。');
    }
    if (wireframe && (settings.objectIds === true || settings.occlusionTargets?.length)) {
        fail('线框图只显示标注，请用实体图生成 Object ID 像素证据。');
    }
    const { focus, phases } = makeEntries(cubes, settings, extra, Boolean(baseline));
    const focusPoints = extra.focusPoints || focus.flatMap(entry => entry.geometry.renderVertices || entry.geometry.vertices);
    const focusBox = extra.focusPoints ? new THREE.Box3().setFromPoints(focusPoints) : focusBounds(focus);
    const framing = fitCameras(focusPoints, focusBox.getCenter(new THREE.Vector3()), settings);
    if (extra.framingOnly === true) return { framing };
    if (settings.occlusionTargets?.length) {
        const entries = new Map(Object.values(phases).flat().map(entry => [entry.id, entry]));
        for (const [id, cube] of baseline?.cubeMetadata || []) {
            if (!entries.has(id)) entries.set(id, { id, name: cube.cubeName });
        }
        const selectable = [...entries.values()];
        settings.occlusionTargets = [...new Set(settings.occlusionTargets.map(id => resolveMarkerEntry(selectable, id).id))];
        if (pixelsPerPhase * settings.occlusionTargets.length * Object.values(phases).length > MAX_PIXELS) {
            fail('遮挡分析的独立渲染像素过多，请减少遮挡目标、视角或单图尺寸。');
        }
    }
    const resources = createResources();
    const state = needsMask ? projectState() : null;
    const stageReports = baseline ? { before: baseline.report } : {};
    let completed = false;
    try {
        const engine = getRenderer();
        engine.setSize(settings.width, settings.height, false);
        const target = needsMask ? resources.owns(new THREE.WebGLRenderTarget(settings.width, settings.height, {
            minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true,
        })) : null;
        if (target) target.texture.generateMipmaps = false;
        const stages = Object.fromEntries(Object.entries(phases).map(([phase, entries]) => {
            const stage = makeScene(entries, settings, resources);
            const diagnostics = collectMeasurements(entries, settings, extra.relationships);
            stageReports[phase] = { contacts: diagnostics.contacts, measurements: diagnostics.measurements, targets: entries
                .filter(entry => entry.role === 'target' || entry.role === 'candidate').map(({ id, name }) => ({ id, name })) };
            if (compare || settings.captureBefore) stage.signatures = signatures(entries, stage.models, resources);
            if (needsMask) {
                stage.pass = buildIdPass(stage, resources);
                if (capturePick || settings.captureBefore) stage.geometry = pickGeometrySnapshot(stage);
            }
            return [phase, { ...stage, diagnostics }];
        }));
        const depthPoints = [...new Set(Object.values(phases).flat())].flatMap(entry => entry.geometry.vertices);
        const beforeSignatures = baseline?.signatures || stages.before?.signatures;
        const afterSignatures = stages.after?.signatures;
        const changed = new Set();
        const changes = [];
        if (beforeSignatures && afterSignatures) {
            for (const cubeId of new Set([...beforeSignatures.keys(), ...afterSignatures.keys()])) {
                const before = beforeSignatures.get(cubeId);
                const after = afterSignatures.get(cubeId);
                const geometryChanged = before?.geometry !== after?.geometry;
                const appearanceChanged = before?.appearance !== after?.appearance;
                if (!geometryChanged && !appearanceChanged) continue;
                changed.add(cubeId);
                changes.push({ cubeId, type: !before ? 'added' : !after ? 'removed' : 'modified', geometryChanged, appearanceChanged });
            }
        }
        const affected = new Set(changed);
        const observed = new Set();
        const covered = { before: new Set(), after: new Set() };
        const frames = [];
        const deltaRegions = [];
        const impactViews = [];
        const captures = new Map();
        const capturedCameras = [];
        const { width, height } = settings;
        const transparent = settings.transparent === true || settings.background === 'transparent';
        const background = transparent ? 0 : settings.background || '#25252b';
        for (const cameraFrame of framing.cameras) {
            const view = cameraFrame.view;
            const camera = makeCamera(cameraFrame, framing, depthPoints);
            capturedCameras.push({ ...cameraFrame, near: camera.near, far: camera.far });
            const frameSet = {};
            if (baseline) {
                const saved = baseline.frames.get(view);
                frameSet.before = { ...saved, phase: 'before' };
                frames.push(frameSet.before);
            }
            for (const [phase, stage] of Object.entries(stages)) {
                const context = canvas2d(width, height);
                const hidden = [];
                if (wireframe) {
                    for (const mesh of stage.models.values()) {
                        hidden.push([mesh, mesh.visible]);
                        mesh.visible = false;
                    }
                }
                engine.setClearColor(background, transparent ? 0 : 1);
                engine.clear();
                engine.render(stage.scene, camera);
                context.drawImage(engine.domElement, 0, 0);
                for (const [mesh, wasVisible] of hidden) mesh.visible = wasVisible;
                const pixels = needsMask ? {
                    ...(needsColor && { rgba: context.getImageData(0, 0, width, height).data }),
                    mask: idPixels(engine, stage, target, camera), ids: stage.pass.ids,
                    geometry: stage.geometry, camera, revision: state.revision,
                } : {};
                drawAnnotations(context, camera, stage.entries, { ...settings, measurements: stage.diagnostics.measurements }, cameraFrame, extra.markers);
                const rendered = { view, phase, width, height, image: png(context.canvas), context, ...pixels };
                if (needsMask) rendered.visibility = objectVisibility(rendered, stage, engine, target, camera, settings);
                frames.push(rendered);
                frameSet[phase] = rendered;
                if (settings.captureBefore) captures.set(view, rendered);
            }
            if (differences) {
                const { before, after } = frameSet;
                const { context, summaries, exposedByCube, changedFacesByCube } = diffFrame(before, after, width, height, changed, affected,
                    settings.differenceTolerance ?? 12);
                frames.push({ view, phase: 'difference', width, height, image: png(context.canvas), context });
                deltaRegions.push({ view, ...summaries });
                const maxGapPixels = settings.gapProbePixels ?? 8;
                impactViews.push({ view, exposedByCube, changedFacesByCube, ...compareSilhouette(before, after, maxGapPixels) });
                for (const phase of ['before', 'after']) {
                    for (const cube of frameSet[phase].visibility.cubes) {
                        if (cube.visiblePixels) observed.add(cube.cubeId);
                        if (!cube.visiblePixels && cube.projectedPixels > 0 && cube.occludedBy.reduce((sum, item) => sum + item.pixels, 0) === cube.projectedPixels) {
                            covered[phase].add(cube.cubeId);
                        }
                    }
                }
            }
        }
        const montage = buildMontage(frames, settings);
        const fixedFraming = { ...framing, cameras: capturedCameras };
        const captureId = settings.captureBefore ? storeBaseline({
            project: Project, width, height, framing: fixedFraming, frames: captures, signatures: stages.current.signatures,
            report: stageReports.current, targets: new Set(stageReports.current.targets.map(target => target.id)),
            cubeMetadata: stages.current.pass.metadata,
            groupIds: new Set((options.includeChildren === false ? [] : options.targets?.length
                ? options.targets.map(resolveNode).filter(node => node instanceof Group) : Group.multi_selected || []).map(group => group.uuid)),
            knownCubes: new Set(Cube.all.map(cube => cube.uuid)),
            options: { ...options, occlusionTargets: settings.occlusionTargets, captureBefore: false },
        }) : undefined;
        const previewId = capturePick ? storePreview(frames, { revision: state.revision }) : undefined;
        const expected = settings.expectedChangedCubeIds ?? (!baseline
            ? (extra.replacements || []).map(item => typeof item.cube === 'string' ? item.cube : item.cube.uuid) : undefined);
        const originalTargets = new Set(stageReports.before?.targets.map(({ id }) => id));
        const impact = differences ? {
            method: 'fixed_camera_object_id_and_rgba', gapProbePixels: settings.gapProbePixels ?? 8,
            thinContourKernelPixels: 3, views: impactViews,
            unobservedChangedCubeIds: changes.filter(({ cubeId }) => !observed.has(cubeId)).map(({ cubeId }) => cubeId),
            fullyOccludedChangedCubeIds: changes.filter(({ cubeId, type }) => !observed.has(cubeId) &&
                (type === 'added' || covered.before.has(cubeId)) && (type === 'removed' || covered.after.has(cubeId))).map(({ cubeId }) => cubeId),
        } : undefined;
        completed = true;
        return {
            ...montage, images: frames.map(({ view, phase, width, height, image }) => ({ view, phase, width, height, image })),
            views: settings.views, framing: fixedFraming, pose: settings.pose || 'viewport', stages: stageReports,
            ...(extra.captureCells === true && { cells: frames.map(({ view, phase, context }) => ({ view, phase, canvas: context.canvas })) }),
            ...(captureId && { beforeId: captureId }),
            ...(previewId && { previewId, pixelOrigin: 'top_left_of_view', capturedRevision: state.revision }),
            ...(settings.objectIds && !capturePick && { previewIdUnavailable: wireframe ? 'wireframe' : 'pixel_budget' }),
            ...(needsMask && { objectVisibility: { method: 'depth_tested_object_id', alphaThreshold: ID_ALPHA_THRESHOLD,
                units: 'screen_pixels', scope: wireframe ? 'underlying_surfaces' : 'solid_preview_objects',
                frames: frames.filter(frame => frame.visibility).map(({ view, phase, visibility }) => ({ view, phase, ...visibility })) } }),
            ...(compare && { affectedCubeIds: [...affected], changedCubes: changes,
                ...(expected && { unexpectedChangedOriginalCubeIds: changes.filter(({ cubeId }) =>
                    originalTargets.has(cubeId) && !expected.includes(cubeId)).map(({ cubeId }) => cubeId) }),
                ...(differences && { differences: deltaRegions, impact }) }),
        };
    } finally {
        try {
            resources.release();
        } finally {
            // WebGL 异常后释放离屏上下文，下一次调用可以重新初始化。
            if (!completed) disposeRenderer();
        }
    }
}

function toolResult(result, options) {
    const { image, images, ...data } = result;
    const separate = options.layout === 'separate' || options.layout === 'single';
    const sent = [];
    if (!separate) sent.push(images.length === 1 ? images[0] : { image, width: result.width, height: result.height, montage: true });
    if (separate || (options.includeSingles === true && images.length > 1)) sent.push(...images);
    const content = [{ type: 'text', text: JSON.stringify({ ...data,
        images: sent.map(({ image, ...metadata }, index) => ({ index: index + 1, ...metadata })),
        ...(result.differences && { differenceLegend: DIFFERENCE_COLORS, boundsFormat: '[xMin, yMin, xMax, yMax]，原点在左上角' }),
    }) }];
    for (const frame of sent) {
        content.push({ type: 'image', mimeType: 'image/png', data: frame.image.slice('data:image/png;base64,'.length) });
    }
    return { content };
}

function comparisonTargets(baseline) {
    const newSelection = new Set(Cube.selected.filter(cube => !baseline.knownCubes.has(cube.uuid)));
    return Cube.all.filter(cube => {
        if (baseline.targets.has(cube.uuid) || newSelection.has(cube)) return true;
        for (let node = cube.parent; node && typeof node === 'object'; node = node.parent) {
            if (baseline.groupIds.has(node.uuid)) return true;
        }
        return false;
    });
}

function executePreview(args, defaults, extra = {}) {
    if (typeof Project === 'undefined' || !Project) fail('请先在 Blockbench 中打开一个模型。', 'NO_ACTIVE_PROJECT');
    const baseline = args.beforeId && BASELINES.get(args.beforeId);
    const options = { objectIds: 'auto', ...baseline?.options, ...defaults, ...args };
    const cubes = baseline?.project === Project && args.targets === undefined
        ? comparisonTargets(baseline)
        : resolveCubes(args.targets, { includeChildren: args.includeChildren !== false });
    return toolResult(renderComponent(cubes, options, extra), options);
}

function previewIssue({ issueId, views, width = 800, height = 800, radius, layout = 'montage', includeSingles }) {
    const issue = resolveInspectionIssue(issueId);
    const { attribution, evidence, worldPosition, pose } = issue;
    const point = vector(worldPosition);
    const related = [evidence.crossingPosition, evidence.pointA, evidence.point, evidence.pointB].filter(Boolean).map(vector);
    const extent = radius ?? Math.max(0.08, 1.35 * Math.max(evidence.distance ?? 0, ...related.map(position => position.distanceTo(point)),
        ...(evidence.dimensions || []), evidence.footprint ? Math.sqrt(evidence.area) * 0.5 : 0));
    const focusPoints = corners.map(corner => point.clone().addScaledVector(vector(corner), extent));
    const neighbors = issue.cubeIds.filter(id => !attribution.primaryCubeIds.includes(id));
    const closeupViews = views || (layout === 'single' ? ['front'] : ['front', 'right', 'iso_front_left', 'iso_bottom_left']);
    const options = { views: closeupViews, width, height,
        pose, layout, includeSingles, padding: 0.08, showNeighbors: true, highlight: true, showPivot: true,
        showVertices: true, contextOpacity: 0.23, objectIds: true };
    const result = renderComponent(resolveCubes(attribution.primaryCubeIds), options, {
        focusPoints,
        neighborIds: neighbors,
        markers: [{ position: worldPosition, label: issue.type }],
    });
    const [located] = attributeIssuesToPreview([issue], result.previewId);
    return toolResult({ ...result, issue: located, focusRadius: extent, highlightedCubeIds: attribution.primaryCubeIds,
        translucentCubeIds: result.objectVisibility.frames[0].excludedCubeIds }, options);
}

export function previewTools(z) {
    const xyz = z.tuple([z.number().finite(), z.number().finite(), z.number().finite()]);
    const view = z.enum([...Object.keys(DIRECTIONS), ...Object.keys(VIEW_ALIASES), 'custom']);
    const projection = z.enum(['orthographic', 'perspective']);
    const size = z.number().int().min(64).max(2048);
    const fov = z.number().min(5).max(120);
    const face = z.enum(BOX_FACES.map(([key]) => key));
    const vertex = z.string().regex(/^v[0-7]$/);
    const edge = z.string().regex(/^e(?:[0-9]|1[01])$/);
    const color = z.string().regex(/^#[0-9a-f]{6}$/i);
    const anchor = z.union([xyz, z.object({ cube: z.string(), type: z.enum(['vertex', 'edge', 'face', 'pivot']), id: z.string().optional() })]);
    const toggle = Object.fromEntries(MARKERS.map(key => [key, z.boolean().optional()]));
    const framing = z.object({ projection, aspect: z.number().positive(), width: size.optional(), height: size.optional(), cameras: z.array(z.object({
        view, target: xyz, direction: xyz, up: xyz, span: z.number().positive(), distance: z.number().positive(), fov,
        near: z.number().finite().optional(), far: z.number().positive().optional(),
    })).min(1).max(12) });
    const common = {
        targets: z.array(z.string()).optional(), includeChildren: z.boolean().optional(),
        views: z.array(view).min(1).max(12).optional(), view: view.optional(),
        cellSize: z.union([size, z.object({ width: size, height: size })]).optional(),
        width: size.optional(), height: size.optional(), columns: z.number().int().min(1).max(12).optional(),
        padding: z.number().min(0).max(2).optional(), projection: projection.optional(), fov: fov.optional(),
        uniformScale: z.boolean().optional(), framing: framing.optional(),
        customView: z.object({ direction: xyz.optional(), position: xyz.optional(), target: xyz.optional(), up: xyz.optional(),
            span: z.number().positive().optional(), fov: fov.optional() }).optional(),
        contextMode: z.enum(['normal', 'all', 'isolate', 'none', 'ghost']).optional(), contextOpacity: z.number().min(0).max(1).optional(),
        mode: z.enum(['normal', 'isolate', 'ghost', 'highlight', 'wireframe', 'vertices']).optional(),
        highlight: z.boolean().optional(), wireframe: z.boolean().optional(), ...toggle,
        annotations: z.array(z.object({ cube: z.string(), ...toggle, vertices: z.array(vertex).optional(), edges: z.array(edge).optional(),
            faces: z.array(face).optional() })).optional(),
        showWorldAxes: z.boolean().optional(), worldOrigin: xyz.optional(), showNeighbors: z.boolean().optional(),
        neighbors: z.array(z.string()).optional(),
        measurements: z.array(z.object({ from: anchor, to: anchor, label: z.string().optional(), color: color.optional() })).max(32).optional(),
        nearestContacts: z.union([z.boolean(), z.array(z.object({ a: z.string(), b: z.string(), type: z.enum(['vertex', 'edge', 'face']).optional() })).max(16)]).optional(),
        background: z.union([color, z.literal('transparent')]).optional(), transparent: z.boolean().optional(), offscreen: z.literal(true).optional(),
        layout: z.enum(['montage', 'separate', 'single']).optional(), includeSingles: z.boolean().optional(),
        pose: z.enum(['viewport', 'edit']).optional(), objectIds: z.boolean().optional(),
        occlusionTargets: z.array(z.string()).max(12).optional().describe('预览中的方块 UUID 或唯一名称。独立渲染以测量遮挡面积。contextMode: normal 会纳入同工程的遮挡物。'),
    };
    const stagedFace = z.object({ uv: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
        texture: z.union([z.string(), z.boolean(), z.null()]).optional(), rotation: z.number().optional() });
    const partialSpec = z.object({
        from: xyz.optional(), to: xyz.optional(), origin: xyz.optional(), rotation: xyz.optional(), inflate: z.number().optional(),
        stretch: xyz.optional(), rescale: z.boolean().optional(), name: z.string().optional(), uuid: z.string().optional(),
        color: z.union([z.number().int(), color]).optional(), box_uv: z.boolean().optional(), mirror_uv: z.boolean().optional(),
        uv_offset: z.tuple([z.number(), z.number()]).optional(), texture: z.union([z.string(), z.boolean(), z.null()]).optional(),
        faces: z.object(Object.fromEntries(BOX_FACES.map(([id]) => [id, stagedFace.optional()]))).optional(),
    });
    const spec = partialSpec.extend({ from: xyz, to: xyz });
    return [
        {
            name: 'preview_component',
            description: '在独立离屏场景中预览方块或骨骼。支持多视角拼图、独立 PNG、半透明上下文、诊断及固定机位。返回 previewId 和实体可见像素面积。captureBefore 保存修改前基准。',
            parameters: z.object({ ...common, captureBefore: z.boolean().optional() }),
            execute: args => executePreview(args, {}),
        },
        {
            name: 'visualize_geometry',
            description: '在独立图像中标注顶点、边、面、枢轴、局部和世界坐标轴、法线及测距。annotations 可按方块 UUID 指定显示项，nearestContacts 可显示最近接触点。',
            parameters: z.object(common),
            execute: args => executePreview(args, {
                ...(args.framing ? {} : { view: 'iso_front_right' }), showPivot: true, showVertices: true, showEdges: true,
                showFaces: true, showLocalAxes: true, showWorldAxes: true, showNormals: true,
            }),
        },
        {
            name: 'preview_compare',
            description: '用相同机位对比修改前后。beforeId 使用保存的基准，candidates、replacements 可模拟修改。返回面积、开缝、细轮廓、露出归属和方块变动。',
            parameters: z.object({ ...common, beforeId: z.string().optional(), differences: z.boolean().optional(),
                differenceTolerance: z.number().int().min(0).max(255).optional(),
                gapProbePixels: z.number().int().min(1).max(32).optional(),
                expectedChangedCubeIds: z.array(z.string()).max(500).optional(),
                candidates: z.array(z.object({ spec, parent: z.string().optional() })).optional(),
                replacements: z.array(z.object({ cube: z.string(), spec: partialSpec, parent: z.string().optional() })).optional(),
            }),
            execute: ({ candidates, replacements, ...args }) => {
                if (!args.beforeId && !candidates?.length && !replacements?.length) fail('请提供 beforeId、candidates 或 replacements 用于比较。');
                return executePreview(args, { compare: true, differences: true }, { candidates, replacements });
            },
        },
        {
            name: 'pick_geometry_from_preview',
            description: '使用插件离屏预览的 previewId 和视角单图左上角像素坐标，查询实际渲染的方块、面、世界坐标、最近顶点和边。radius 可查附近像素，外部截图需要重新取景。',
            parameters: z.object({ previewId: z.string().min(1), view, phase: z.enum(['current', 'before', 'after']).optional(),
                pixel: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]), radius: z.number().int().min(0).max(64).optional() }),
            execute: pickGeometry,
        },
        {
            name: 'preview_issue',
            description: '使用质量检查返回的 issueId，在异常位置生成多视角高清特写，标记源方块、枢轴与顶点，半透明显示相邻方块。',
            parameters: z.object({ issueId: z.string().min(1), views: z.array(view.exclude(['custom'])).min(1).max(8).optional(),
                width: size.optional(), height: size.optional(), radius: z.number().positive().finite().optional(),
                layout: z.enum(['montage', 'separate', 'single']).optional(), includeSingles: z.boolean().optional() }),
            execute: previewIssue,
        },
    ];
}
