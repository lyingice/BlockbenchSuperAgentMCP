import {geometryFor, geometryForSpec, modelError, parentMatrix, resolveCube, resolveCubes, resolveNode} from './geometry.js';
import {authorGapTechnique} from './knowledge.js';
import {modelingPreparers} from './modeling.js';
import {renderComponent} from './preview.js';
import {boundsDistance, faceOpacity, freeEndFace, imageResponse, inspectBoxPair, lowerPivotCorner, pointBoxDepth,
    separatingAxes, sharedLowerCorners, uninflatedWorldVertices} from './relationships.js';
import {checkProject, projectParameters, projectState, runTransaction} from './transaction.js';
import {prepareFaceUvInheritance} from './uv.js';

const EPS = 1e-7;
const CONTACT = 2e-5;
const XYZ = ['x', 'y', 'z'];
const STAGED = new Map();
const MAX_STAGED = 24;
const PARTITIONS = {
    1: [[0, 1]],
    2: [[0, 0.5], [0.5, 1]],
    3: [[0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1]],
};
const TETRAHEDRA = [[0, 1, 3, 7], [0, 3, 2, 7], [0, 2, 6, 7], [0, 6, 4, 7], [0, 4, 5, 7], [0, 5, 1, 7]];
const SIDE_QUADS = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 2, 6, 4], [1, 5, 7, 3]];
const WEIGHTS = {coverage: 8, protrusion: 4, overlap: 0, cubeCount: 0.2, thickness: 0.5, contour: 0.35,
    uvDensity: 0.25, sourceResize: 0.6, visibleGap: 10, occlusion: 6, zFighting: 2, inset: 0.35};
const SCORE_MODES = {
    strict_geometry: {protrusion: 8, visibleGap: 12, occlusion: 10, zFighting: 4},
    ysm_artistic: {},
    author_style: {thickness: 0.8, contour: 0.85, uvDensity: 0.55},
};
const VIEW_DIRECTIONS = {front: [0, 0, -1], back: [0, 0, 1], left: [-1, 0, 0], right: [1, 0, 0],
    top: [0, 1, 0], bottom: [0, -1, 0], iso_front_left: [-1, 1, -1], iso_front_right: [1, 1, -1],
    iso_bottom_left: [-1, -1, -1], custom: [1, -0.8, -1]};
const DEFAULT_VIEWS = ['front', 'left', 'iso_front_left', 'iso_bottom_left'];
const COVERAGE_DIRECTIONS = [...Object.values(VIEW_DIRECTIONS).slice(0, 6),
    ...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])))];
const FACES = ['north', 'east', 'south', 'west', 'up', 'down'];
const sample = (a, b, t) => a.clone().lerp(b, t);
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const round = value => +value.toFixed(6);
const coords = vector => vector.toArray().map(round);
const isGroup = node => node instanceof Group;
const isVisible = cube => {
    for (let node = cube; node && typeof node === 'object'; node = node.parent) {
        if (node.visibility === false || node.mesh?.visible === false) return false;
    }
    return true;
};
const geometry = cube => geometryFor(cube, {pose: 'edit'});
const specGeometry = (spec, parent) => geometryForSpec(spec, parent, {pose: 'edit'});

function anchorIndices(box, anchor) {
    if (!anchor) return null;
    if (anchor.type === 'vertex') {
        if (/^v[0-7]$/.test(anchor.id)) return [Number(anchor.id.slice(1))];
    } else {
        const features = anchor.type === 'edge' ? box.edges : box.faces;
        const feature = features.find(item => item.id === anchor.id);
        if (feature) return feature.vertices;
    }
    throw modelError('INVALID_ANCHOR', `方块 ${box.cube.name} 上没有 ${anchor.type} ${anchor.id}。`);
}

function panel(box, face, preferredCorner, referenceId) {
    const index = face.vertices[0];
    const reference = referenceId && box.faces.find(item => item.id === referenceId);
    if (reference?.axis === face.axis) return null;
    const variable = [1, 2, 4].filter(bit => face.vertices.includes(index ^ bit));
    const yBit = reference ? variable.find(bit => bit !== 1 << reference.axis) : variable.includes(2) ? 2 :
        variable.reduce((best, bit) => Math.abs(box.vertices[index ^ bit].y - box.vertices[index].y) >
            Math.abs(box.vertices[index ^ best].y - box.vertices[index].y) ? bit : best);
    const crossBit = variable.find(bit => bit !== yBit);
    const lowest = box.vertices[index ^ yBit].y < box.vertices[index].y ? index ^ yBit : index;
    const alternate = reference ? !reference.vertices.includes(lowest) : preferredCorner !== undefined && ((preferredCorner ^ lowest) & crossBit);
    const lowerIndex = alternate ? lowest ^ crossBit : lowest;
    const outer = [box.vertices[lowerIndex], box.vertices[lowerIndex ^ yBit]];
    const inner = [box.vertices[lowerIndex ^ crossBit], box.vertices[lowerIndex ^ crossBit ^ yBit]];
    const outerFace = box.faces.find(item => item !== face && item.vertices.includes(lowerIndex) && item.vertices.includes(lowerIndex ^ yBit));
    const innerFace = box.faces.find(item => item.axis === outerFace.axis && item !== outerFace);
    return {face, outer, inner, outerFace, innerFace, thickness: outer[0].distanceTo(inner[0]),
        up: outer[1].clone().sub(outer[0]).normalize(), into: inner[0].clone().sub(outer[0]).normalize()};
}

function matchingPanels(a, b, anchors, pinned, args) {
    const derived = [a, b].map(box => freeEndFace(box, pinned.get(box.id)?.pivot ?? lowerPivotCorner(box)));
    const relevant = [a, b].map((box, i) => {
        const anchor = anchors.get(box.id);
        const selected = anchorIndices(box, anchor);
        if (anchor) return box.faces.filter(face => selected.every(index => face.vertices.includes(index)) &&
            (anchor.type !== 'face' || face.id === anchor.id));
        if (derived[i] && pinned.has(box.id)) return [derived[i].face];
        return box.faces;
    });
    if (relevant.some(faces => !faces.length)) return null;
    const relation = inspectBoxPair(a, b, {includeNearestEdges: false, includeNearestVertices: false,
        includeCoplanar: false, maxGap: args.maxGap ?? 8});
    const maxGap = args.maxGap ?? 8;
    const contacts = new Map(relation.faceDistances.map(contact => [`${contact.a}/${contact.b}`, contact]));
    let best;
    for (const first of relevant[0]) {
        for (const second of relevant[1]) {
            if (first.enabled === false || second.enabled === false) continue;
            const contact = contacts.get(`${first.id}/${second.id}`);
            if (!contact || contact.distance > maxGap) continue;
            const [left, right] = [first, second].map((face, i) => {
                const box = i === 0 ? a : b;
                const explicit = anchors.get(box.id);
                const corners = anchorIndices(box, explicit);
                return panel(box, face, explicit?.type === 'vertex' ? corners[0] : derived[i]?.face.id === face.id ? derived[i].lower : undefined,
                    args.referenceMap.get(box.id));
            });
            if (!left || !right || left.thickness < EPS || right.thickness < EPS || left.up.lengthSq() < EPS || right.up.lengthSq() < EPS) continue;
            if (derived[1]?.face.id !== second.id && anchors.get(b.id)?.type !== 'vertex' && !args.referenceMap.has(b.id)) {
                const straight = left.outer[0].distanceTo(right.outer[0]) + left.inner[0].distanceTo(right.inner[0]);
                const crossed = left.outer[0].distanceTo(right.inner[0]) + left.inner[0].distanceTo(right.outer[0]);
                if (crossed < straight) {
                    [right.outer, right.inner] = [right.inner, right.outer];
                    [right.outerFace, right.innerFace] = [right.innerFace, right.outerFace];
                    right.into.negate();
                }
            }
            const seams = [0, 0.25, 0.5, 0.75, 1].map(height => {
                const start = sample(...left.outer, height);
                const end = sample(...right.outer, height);
                const midpoint = sample(start, end, 0.5);
                const length = start.distanceTo(end);
                const supported = length > CONTACT && length <= maxGap && pointBoxDepth(a, midpoint) < -CONTACT &&
                    pointBoxDepth(b, midpoint) < -CONTACT;
                return {height, start, end, length, supported};
            });
            const open = seams.filter(item => item.supported);
            if (!open.length) continue;
            const [firstCenter, secondCenter] = [first.center, second.center];
            const towards = secondCenter.clone().sub(firstCenter).normalize();
            const opposing = first.normal.dot(towards) - second.normal.dot(towards);
            const derivedCount = Number(derived[0]?.face.id === first.id) + Number(derived[1]?.face.id === second.id);
            if (opposing < 0.15 && !derivedCount && !anchors.size) continue;
            const meanGap = open.reduce((sum, item) => sum + item.length, 0) / open.length;
            const height = Math.min(left.outer[0].distanceTo(left.outer[1]), right.outer[0].distanceTo(right.outer[1]));
            const matchedPivots = [a, b].filter(box => pinned.has(box.id)).length;
            const score = (matchedPivots * 5 + derivedCount) * 2 + opposing + open.length * 0.25 +
                left.up.dot(right.up) * 0.5 - meanGap / Math.max(0.25, height) - contact.distance / Math.max(maxGap, EPS);
            if (!best || score > best.score) best = {boxes: [a, b], panels: [left, right], seams, score, relation};
        }
    }
    return best;
}

function seamPoint(panels, width, height, depth) {
    const ends = panels.map(({outer, inner}) => sample(sample(...outer, height), sample(...inner, height), depth));
    return sample(...ends, width);
}

function tetrahedron(vertices, indices) {
    const [origin, ...ends] = indices.map(index => vertices[index]);
    const [a, b, c] = ends.map(point => point.clone().sub(origin));
    const matrix = new THREE.Matrix3().set(a.x, b.x, c.x, a.y, b.y, c.y, a.z, b.z, c.z);
    return Math.abs(matrix.determinant()) > EPS * EPS ? {origin, inverse: matrix.invert()} : null;
}

function gapEnvelope(seam, scene) {
    // 用自由端截面和内外表面构成分段包络。包络只用于测量，应用时永远只创建 Cube。
    const tetrahedra = [];
    const surfaces = [];
    const targets = [];
    const scratch = new THREE.Vector3();
    const panels = seam.panels;
    const addQuad = (corners, [a, b, c, d]) => {
        for (const vertices of [[a, b, c], [a, c, d]]) {
            const triangle = new THREE.Triangle(...vertices.map(index => corners[index]));
            if (triangle.getArea() > EPS * EPS) surfaces.push(triangle);
        }
    };
    for (let step = 0; step < 4; step++) {
        const corners = Array.from({length: 8}, (_, i) => seamPoint(panels, i & 1 ? 1 : 0, (step + Number(Boolean(i & 2))) / 4,
            i & 4 ? 1 : 0));
        for (const indices of TETRAHEDRA) {
            const tetra = tetrahedron(corners, indices);
            if (tetra) tetrahedra.push(tetra);
        }
        for (const quad of SIDE_QUADS) addQuad(corners, quad);
        if (step === 0) addQuad(corners, [0, 4, 5, 1]);
        if (step === 3) addQuad(corners, [2, 3, 7, 6]);
    }
    for (const h of [0, 1 / 8, 1 / 4, 3 / 8, 1 / 2, 5 / 8, 3 / 4, 7 / 8, 1]) {
        for (const w of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]) {
            for (const d of [0, 0.25, 0.5, 0.75, 1]) {
                const point = seamPoint(panels, w, h, d);
                if (seam.boxes.some(box => pointBoxDepth(box, point) >= -CONTACT)) continue;
                if (scene.some(box => pointBoxDepth(box, point) >= -CONTACT)) continue;
                targets.push({point, weight: d === 0 ? 3 : d === 0.25 ? 2 : 1});
            }
        }
    }
    const inside = point => tetrahedra.some(({origin, inverse}) => {
        const local = scratch.copy(point).sub(origin).applyMatrix3(inverse);
        return local.x >= -CONTACT && local.y >= -CONTACT && local.z >= -CONTACT && local.x + local.y + local.z <= 1 + CONTACT;
    });
    for (const box of seam.boxes) for (const face of box.faces) addQuad(box.vertices, face.vertices);
    const outsideDistance = point => {
        if (inside(point) || seam.boxes.some(box => pointBoxDepth(box, point) >= -CONTACT)) return 0;
        return Math.sqrt(surfaces.reduce((minimum, triangle) =>
            Math.min(minimum, triangle.closestPointToPoint(point, scratch).distanceToSquared(point)), Infinity));
    };
    return {targets, weight: targets.reduce((total, target) => total + target.weight, 0), outsideDistance};
}

function viewDirections(args) {
    return (args.views ?? DEFAULT_VIEWS).map(name => ({name,
        direction: new THREE.Vector3(...(name === 'custom' ? args.customView?.direction ?? VIEW_DIRECTIONS.custom : VIEW_DIRECTIONS[name])).normalize()}));
}

function faceAvailable(box, face) {
    return face && face.enabled !== false && box.cube?.faces?.[face.id]?.enabled !== false;
}

function rayBox(box, point, direction, maxDistance = Infinity, opaqueFace) {
    let first = -Infinity;
    let last = Infinity;
    let lastFace;
    for (const face of box.faces) {
        const offset = face.normal.dot(face.center) - face.normal.dot(point);
        const facing = face.normal.dot(direction);
        if (Math.abs(facing) < EPS) {
            if (offset < -CONTACT) return Infinity;
            continue;
        }
        const distance = offset / facing;
        if (facing < 0 && distance > first) first = distance;
        if (facing > 0 && distance < last) [last, lastFace] = [distance, face];
        if (first > last + CONTACT) return Infinity;
    }
    if (opaqueFace) return last > CONTACT && last < maxDistance && opaqueFace(box, lastFace) ? last : Infinity;
    if (first > CONTACT && first < maxDistance) return first;
    if (last > CONTACT && last < maxDistance) return last;
    return Infinity;
}

function surfaceProfile(seam, scene, args, gridSize = 5) {
    const panels = seam.panels;
    const thickness = Math.min(...panels.map(panel => panel.thickness));
    const outward = panels[0].outerFace.normal.clone().add(panels[1].outerFace.normal).normalize();
    if (outward.lengthSq() < EPS) outward.copy(panels[0].outerFace.normal);
    const up = panels[0].up.clone().add(panels[1].up).normalize();
    const triangles = [];
    const quad = (points, direction, role) => {
        for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) {
            const triangle = new THREE.Triangle(points[a], points[b], points[c]);
            const normal = triangle.getNormal(new THREE.Vector3());
            if (normal.dot(direction) < 0) normal.negate();
            if (normal.dot(direction) > EPS) triangles.push({triangle, normal, direction, role});
        }
    };
    const at = (w, h, d = 0) => seamPoint(panels, w, h, d);
    for (let i = 0; i < 4; i++) {
        const h0 = i / 4;
        const h1 = (i + 1) / 4;
        quad([at(0, h0), at(1, h0), at(1, h1), at(0, h1)], outward, 'outer_surface');
    }
    if (args.preserveOuterContour !== false) {
        quad([at(0, 1), at(1, 1), at(1, 1, 1), at(0, 1, 1)], up, 'upper_contour');
        quad([at(0, 0), at(1, 0), at(1, 0, 1), at(0, 0, 1)], up.clone().negate(), 'lower_contour');
    }
    for (const [i, box] of seam.boxes.entries()) {
        const face = panels[i].outerFace;
        if (faceAvailable(box, face)) quad(face.vertices.map(index => box.vertices[index]), face.normal, 'reference_face');
    }
    const context = [...seam.boxes, ...scene];
    const views = viewDirections(args);
    const visibilityDirections = COVERAGE_DIRECTIONS.map(direction => new THREE.Vector3(...direction).normalize());
    const opacityCache = args.opacityCache;
    const opacity = (box, face) => faceAvailable(box, face) ? faceOpacity(box, face, opacityCache) : 'hidden';
    const opaqueFace = (box, face) => opacity(box, face) === 'opaque';
    const blocked = (point, direction, boxes = context, limit = Infinity) => boxes.some(box =>
        isVisible(box.cube) && Number.isFinite(rayBox(box, point, direction, limit, opaqueFace)));
    const affected = (point, normal, boxes = context) => views.filter(view => view.direction.dot(normal) > 0.08 &&
        !blocked(point, view.direction, boxes)).map(view => view.name);
    const scratch = new THREE.Vector3();
    const signedProtrusion = point => {
        let best;
        // For a folded patch, use the frontmost facet along its projection direction.
        const hits = new Map();
        for (const profile of triangles) {
            const {triangle, normal, direction, role} = profile;
            const distance = (normal.dot(point) - normal.dot(triangle.a)) / normal.dot(direction);
            if (!triangle.containsPoint(scratch.copy(point).addScaledVector(direction, -distance))) continue;
            const key = role === 'reference_face' ? profile : role;
            if (!hits.has(key) || distance < hits.get(key).distance) hits.set(key, {distance, normal, direction, role});
        }
        for (const hit of hits.values()) {
            if (hit.distance <= CONTACT || hit.distance <= (best?.distance ?? 0) || blocked(point, hit.direction)) continue;
            best = hit;
        }
        return best;
    };
    const targetSamples = Array.from({length: gridSize}, (_, i) => (i + 0.5) / gridSize);
    const derivative = 0.25 / gridSize;
    const targets = [];
    for (const h of targetSamples) {
        for (const w of targetSamples) {
            const point = at(w, h);
            const into = at(w, h, 1).sub(point);
            const tangentW = at(w + derivative, h).sub(at(w - derivative, h));
            const tangentH = at(w, h + derivative).sub(at(w, h - derivative));
            const normal = tangentW.cross(tangentH);
            const area = normal.length() * 4;
            if (area < EPS) continue;
            normal.normalize();
            if (normal.dot(into) > 0) normal.negate();
            if (context.some(box => pointBoxDepth(box, point) >= -CONTACT) || blocked(point, normal)) continue;
            targets.push({point, normal, area, depth: Math.abs(into.dot(normal))});
        }
    }
    return {thickness, outward, signedProtrusion, blocked, affected, targets, views, visibilityDirections, context, opacity};
}

function workParent(cubes, args) {
    if (args.parent) {
        if (args.parent === 'root') return 'root';
        const parent = resolveNode(args.parent);
        if (!isGroup(parent)) throw modelError('INVALID_PARENT', '补块父节点必须是骨骼或 root。');
        return parent;
    }
    for (let parent = cubes[0].parent; isGroup(parent); parent = parent.parent) {
        if (cubes.every(cube => {
            for (let ancestor = cube.parent; isGroup(ancestor); ancestor = ancestor.parent) if (ancestor === parent) return true;
            return false;
        })) return parent;
    }
    return 'root';
}

function parentOffset(parent) {
    return Format.bone_rig && isGroup(parent) && (parent.getTypeBehavior?.('use_absolute_position') ?? true)
        ? [...parent.origin] : [0, 0, 0];
}

function candidateFrames(seam, parent) {
    const worldToParent = parentMatrix(parent, {pose: 'edit'}).invert();
    const [a, b] = seam.panels;
    const chord = seamPoint(seam.panels, 1, 0.5, 0.5).sub(seamPoint(seam.panels, 0, 0.5, 0.5));
    const openChord = seam.seams.find(item => item.supported);
    if (chord.lengthSq() <= EPS && openChord) chord.copy(openChord.end).sub(openChord.start);
    const across = chord.transformDirection(worldToParent);
    const blendedUp = a.up.clone().add(b.up).normalize();
    const blendedAcross = a.outerFace.normal.clone().add(b.outerFace.normal).cross(blendedUp).normalize();
    const frames = [];
    const add = (label, lateral, height) => {
        const y = height.clone().transformDirection(worldToParent);
        const x = lateral.clone().transformDirection(worldToParent);
        x.addScaledVector(y, -x.dot(y)).normalize();
        if (x.dot(across) < 0) x.negate();
        const z = x.clone().cross(y).normalize();
        if (z.lengthSq() < 0.5 || frames.some(frame => frame.x.dot(x) > 0.99999 && frame.y.dot(y) > 0.99999)) return;
        const order = Format.euler_order || 'ZYX';
        const matrix = new THREE.Matrix4().makeBasis(x, y, z);
        const euler = new THREE.Euler().setFromRotationMatrix(matrix, order);
        const rotation = [euler.x, euler.y, euler.z].map(value => value * 180 / Math.PI);
        frames.push({label, x, y, z, rotation, worldToParent});
    };
    if (!Format.rotate_cubes) {
        const unit = axis => new THREE.Vector3().setComponent(axis, 1);
        return [[0, 1], [2, 1], [1, 0], [1, 2]].map(([side, height]) => {
            const x = unit(side);
            const y = unit(height);
            return {label: `axis_aligned_${side}${height}`, x, y, z: x.clone().cross(y), rotation: [0, 0, 0], worldToParent, permute: true};
        });
    }
    add('bridge', across.clone().transformDirection(worldToParent.clone().invert()), blendedUp);
    add('bisector', blendedAcross, blendedUp);
    add('source_a', a.face.normal, a.up);
    add('source_b', b.face.normal, b.up);
    for (const [index, height] of [0.125, 0.375, 0.625, 0.875].entries()) {
        const lateral = seamPoint(seam.panels, 1, height, 0).sub(seamPoint(seam.panels, 0, height, 0));
        add(`local_bridge_${index + 1}`, lateral, blendedUp);
    }
    for (const [index, weight] of [0.3, 0.7].entries()) {
        add(`tilted_bridge_${index + 1}`, openChord.end.clone().sub(openChord.start), sample(a.up, b.up, weight));
    }
    return frames;
}

function pieceFor(seam, range, frame, option, parent, args) {
    const {x, y, z, worldToParent} = frame;
    const depthDirection = seam.panels[0].into.clone().add(seam.panels[1].into).transformDirection(worldToParent).dot(z);
    const outerValues = [];
    const innerValues = [];
    const padding = args.allowInternalOverlap === false ? 0 : option.padding;
    const minWidth = range.width[0] - padding;
    const maxWidth = range.width[1] + padding;
    const minHeight = range.height[0] + (range.height[0] === 0 ? option.clip : -padding / 2);
    const maxHeight = range.height[1] + (range.height[1] === 1 ? -option.clip : padding / 2);
    for (const width of [minWidth, (minWidth + maxWidth) / 2, maxWidth]) {
        for (const height of [minHeight, (minHeight + maxHeight) / 2, maxHeight]) {
            for (const [depth, values] of [[0, outerValues], [1, innerValues]]) {
                const point = seamPoint(seam.panels, width, height, depth).applyMatrix4(worldToParent);
                values.push([point.dot(x), point.dot(y), point.dot(z)]);
            }
        }
    }
    const all = [...outerValues, ...innerValues];
    const from = XYZ.map((_, axis) => Math.min(...all.map(point => point[axis])));
    const to = XYZ.map((_, axis) => Math.max(...all.map(point => point[axis])));
    const parentToWorld = worldToParent.clone().invert();
    const worldDepth = z.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(parentToWorld)).length();
    const inherited = Math.min(...seam.panels.map(panel => panel.thickness));
    const desired = typeof args.preferredThickness === 'number' ? args.preferredThickness : inherited;
    const thickness = desired * option.thickness / worldDepth;
    const outer = outerValues.map(value => value[2]);
    const edge = depthDirection >= 0 ? Math.min(...outer) : Math.max(...outer);
    const interior = depthDirection >= 0 ? Math.max(...outer) : Math.min(...outer);
    const surface = edge + (interior - edge) * option.inset + Math.sign(depthDirection || 1) *
        (option.recess * thickness + (option.preferInset ? args.targetInset / worldDepth : 0));
    if (option.fitOuterHeight) {
        const outerHeight = outerValues.map(value => value[1]);
        from[1] = Math.min(...outerHeight);
        to[1] = Math.max(...outerHeight);
    }
    if (depthDirection >= 0) [from[2], to[2]] = [surface, surface + thickness];
    else [from[2], to[2]] = [surface - thickness, surface];
    if (from.some((value, axis) => to[axis] - value <= CONTACT)) return null;
    const inflate = args.inflate ?? 0;
    const pivot = x.clone().multiplyScalar(from[0]).addScaledVector(y, from[1]).addScaledVector(z, surface);
    const origin = parentOffset(parent).map((value, axis) => value + pivot.getComponent(axis));
    const offsets = [from[0], from[1], surface];
    const spec = {
        name: args.name ?? (args.mode === 'decorative' ? '转角装饰' : '镶嵌补块'), origin,
        from: from.map((value, axis) => origin[axis] + value - offsets[axis] + inflate),
        to: to.map((value, axis) => origin[axis] + value - offsets[axis] - inflate),
        rotation: frame.rotation, inflate, autouv: 0,
    };
    if (frame.permute) {
        const localBounds = new THREE.Box3().setFromPoints([from, to].map(([u, v, w]) =>
            x.clone().multiplyScalar(u).addScaledVector(y, v).addScaledVector(z, w)));
        for (let axis = 0; axis < 3; axis++) {
            const offset = origin[axis] - pivot.getComponent(axis);
            spec.from[axis] = localBounds.min.getComponent(axis) + offset + inflate;
            spec.to[axis] = localBounds.max.getComponent(axis) + offset - inflate;
        }
    }
    if (option.pivotVertex) {
        const index = Number(option.pivotVertex.slice(1));
        const offset = XYZ.map((_, axis) => (index & (1 << axis) ? spec.to[axis] : spec.from[axis]) - spec.origin[axis]);
        const world = x.clone().multiplyScalar(offset[0]).addScaledVector(y, offset[1]).addScaledVector(z, offset[2]);
        spec.origin = spec.origin.map((value, axis) => value + world.getComponent(axis));
        spec.from = spec.from.map((value, axis) => value + world.getComponent(axis) - offset[axis]);
        spec.to = spec.to.map((value, axis) => value + world.getComponent(axis) - offset[axis]);
    }
    if (spec.from.some((value, axis) => value >= spec.to[axis]) ||
        ![...origin, ...spec.from, ...spec.to, ...spec.rotation].every(Number.isFinite)) return null;
    const thicknessAxis = frame.permute ? z.toArray().findIndex(value => Math.abs(value) > 0.5) : 2;
    const piece = {spec, geometry: specGeometry(spec, parent), desired, frame: frame.label, thicknessAxis};
    if (option.offset !== undefined) {
        const normal = option.normal;
        const center = seamPoint(seam.panels, (range.width[0] + range.width[1]) / 2, (range.height[0] + range.height[1]) / 2, 0);
        const faceOffset = box => box.center.clone().sub(center).dot(normal) +
            Math.abs(box.axes[thicknessAxis].dot(normal)) * box.dimensions.getComponent(thicknessAxis) / 2;
        const delta = normal.clone().multiplyScalar(option.offset - faceOffset(piece.geometry))
            .applyMatrix3(new THREE.Matrix3().setFromMatrix4(worldToParent));
        for (const key of ['origin', 'from', 'to']) spec[key] = spec[key].map((value, i) => value + delta.getComponent(i));
        piece.geometry = specGeometry(spec, parent);
        piece.actualOffset = faceOffset(piece.geometry);
        piece.requestedOffset = option.offset;
    }
    return piece;
}

function sampledPoints(box) {
    const samples = [];
    const base = box.vertices[0];
    const basis = [1, 2, 4].map(index => box.vertices[index].clone().sub(base));
    for (const x of [0, 0.25, 0.5, 0.75, 1]) {
        for (const y of [0, 0.25, 0.5, 0.75, 1]) {
            for (const z of [0, 0.5, 1]) {
                if (x === 0 || x === 1 || y === 0 || y === 1 || z === 0 || z === 1) {
                    samples.push(base.clone().addScaledVector(basis[0], x).addScaledVector(basis[1], y).addScaledVector(basis[2], z));
                }
            }
        }
    }
    return samples;
}

function predictedUvError(piece, sources, args) {
    if (args.uvMode === 'none') return 0;
    const box = piece.geometry;
    const lateral = box.faces.find(face => face.axis === piece.thicknessAxis);
    if (!lateral) return 0;
    const sizes = (owner, face) => face.vertices.slice(1, 3).map((_, index) =>
        owner.localVertices[face.vertices[index]].distanceTo(owner.localVertices[face.vertices[index + 1]])).sort((a, b) => a - b);
    const target = sizes(box, lateral);
    let matching;
    for (const source of sources) {
        for (const face of source.faces) {
            const native = source.cube.faces?.[face.id];
            const uv = native?.uv;
            if (native?.texture === null || uv?.length !== 4 || source.cube.box_uv) continue;
            const texture = native.getTexture?.();
            const scaleX = texture?.width / texture?.getUVWidth?.() || 1;
            const scaleY = (texture?.height / (texture?.frameCount || 1)) / texture?.getUVHeight?.() || 1;
            const pixels = [Math.abs(uv[2] - uv[0]) * scaleX, Math.abs(uv[3] - uv[1]) * scaleY].sort((a, b) => a - b);
            const dimensions = sizes(source, face);
            if ([...pixels, ...dimensions].some(value => value <= EPS)) continue;
            const alignment = Math.abs(face.normal.dot(lateral.normal));
            if (!matching || alignment > matching.alignment) matching = {pixels, dimensions, alignment};
        }
    }
    if (!matching) return 0;
    return target.reduce((sum, size, i) => {
        const expected = matching.pixels[i] * size / matching.dimensions[i];
        const actual = args.uvMode === 'share' ? matching.pixels[i] : Math.max(1, Math.round(expected));
        return sum + Math.abs(actual - expected) / Math.max(1, expected);
    }, 0) / target.length;
}

function faceIntersection(source, face, box) {
    let polygon = face.vertices.map(index => source.vertices[index]);
    for (const plane of box.faces) {
        if (polygon.length < 3) return [];
        const offset = plane.normal.dot(plane.center) + CONTACT;
        const clipped = [];
        for (const [i, point] of polygon.entries()) {
            const next = polygon[(i + 1) % polygon.length];
            const depth = offset - plane.normal.dot(point);
            const nextDepth = offset - plane.normal.dot(next);
            if (depth >= 0) clipped.push(point);
            if ((depth >= 0) !== (nextDepth >= 0)) clipped.push(sample(point, next, depth / (depth - nextDepth)));
        }
        polygon = clipped;
    }
    return polygon;
}

function measureContact(piece, source, seam, profile, sat) {
    const role = seam.boxes.includes(source) ? 'seam_source' : 'neighbor';
    const evidence = {cubeId: source.id, name: source.cube?.name, role,
        penetrationDepth: sat.penetrationDepth, axis: sat.axis && coords(sat.axis)};
    let visibleOcclusion = 0;
    let coplanar = 0;
    if (!sat.hasVolume) return {...evidence, visibleOcclusion, coplanar};
    const others = profile.context.filter(box => box !== source);
    for (const face of source.faces) {
        if (profile.opacity(source, face) === 'hidden' || face.area < EPS) continue;
        const polygon = faceIntersection(source, face, piece.geometry);
        if (polygon.length < 3) continue;
        const coincident = piece.geometry.faces.some(candidate => candidate.normal.dot(face.normal) > 0.99999 &&
            Math.abs(candidate.normal.dot(candidate.center) - candidate.normal.dot(face.center)) < CONTACT * 4);
        if (role === 'seam_source' && !coincident) continue;
        const center = polygon.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(polygon.length);
        const viewed = [...profile.visibilityDirections.filter(direction => face.normal.dot(direction) > 0.1), face.normal];
        for (const [i, point] of polygon.entries()) {
            const next = polygon[(i + 1) % polygon.length];
            const area = new THREE.Triangle(point, next, center).getArea();
            if (area < EPS) continue;
            const witness = point.clone().add(next).add(center).divideScalar(3);
            const visible = viewed.some(direction => !profile.blocked(witness, direction, others));
            if (!visible) continue;
            if (coincident) coplanar += area;
            else if (pointBoxDepth(piece.geometry, witness) > CONTACT && Number.isFinite(rayBox(piece.geometry, witness, face.normal))) {
                visibleOcclusion += area;
            }
        }
    }
    return {...evidence, visibleOcclusion, coplanar};
}

function measurePiece(piece, seam, envelope, profile, args) {
    const box = piece.geometry;
    const contributors = profile.context.filter(source => boundsDistance(box.bounds, source.bounds) <= CONTACT);
    const collisions = contributors.map(source => ({source, sat: separatingAxes(box, source, CONTACT)})).filter(({sat}) => sat.intersects);
    const mounted = collisions.map(item => item.source.id);
    const overlaps = collisions.filter(item => item.sat.hasVolume);
    const contactEvidence = collisions.map(({source, sat}) => measureContact(piece, source, seam, profile, sat));
    const neighbors = contactEvidence.filter(item => item.role === 'neighbor');
    const foreignDepth = Math.max(0, ...neighbors.map(item => item.penetrationDepth));
    const points = sampledPoints(box);
    const legacy = args.surfaceMode === 'geometric_envelope';
    let maximum = 0;
    let peak;
    let peakKind;
    let peakNormal;
    let internal = 0;
    let hidden = 0;
    for (const point of points) {
        if (seam.boxes.some(source => pointBoxDepth(source, point) > CONTACT)) {
            internal++;
            continue;
        }
        if (profile.context.some(source => pointBoxDepth(source, point) > CONTACT)) hidden++;
        const witness = legacy ? {distance: envelope.outsideDistance(point), role: 'geometric_envelope'} : profile.signedProtrusion(point);
        if ((witness?.distance ?? 0) > maximum) {
            maximum = witness.distance;
            peak = point;
            peakKind = witness.role;
            peakNormal = witness.normal ?? point.clone().sub(box.center).normalize();
        }
    }
    const targetNormal = seam.panels[0].into.clone().add(seam.panels[1].into).normalize();
    const contour = 1 - Math.abs(box.axes[piece.thicknessAxis].dot(targetNormal));
    const limiter = Format.cube_size_limiter;
    const legalSize = !limiter?.test || globalThis.settings?.deactivate_size_limit?.value ||
        !limiter.test({...piece.spec, stretch: [1, 1, 1]}, {from: piece.spec.from, to: piece.spec.to});
    const thickness = box.dimensions.getComponent(piece.thicknessAxis);
    return {...piece, mounted, contactEvidence, hasOverlap: overlaps.length > 0, foreignDepth, maximum, peak, peakKind, peakNormal,
        internal: internal / points.length, hidden: hidden / points.length,
        visibleOverlap: neighbors.reduce((total, item) => total + item.visibleOcclusion, 0),
        zFighting: contactEvidence.reduce((total, item) => total + item.coplanar, 0),
        thicknessError: Math.abs(thickness - piece.desired) / Math.max(piece.desired, CONTACT),
        contour, uvDensityError: predictedUvError(piece, seam.boxes, args), sampleCount: points.length, legalSize};
}

function fittingLimits(args) {
    const {intent} = args;
    if (args.offsetRange && (!intent || args.offsetRange[0] > args.offsetRange[1])) {
        throw modelError('INCOMPATIBLE_CONSTRAINTS', 'offsetRange 需配合 intent，并按最小、最大幅度排列。');
    }
    const offsetRange = args.offsetRange ?? (intent === 'raised_pleat' ? [0.005, 0.015] : [0.01, 0.05]);
    const preserveOuterContour = args.preserveOuterContour ?? args.preserveOuterSurface !== false;
    const explicitMaximums = [args.maxProtrusion, args.maxExternalProtrusion].filter(value => value !== undefined);
    const maxExternalProtrusion = explicitMaximums.length ? Math.min(...explicitMaximums) : preserveOuterContour ? 0.02 : 0.25;
    return {...(intent && {intent, offsetRange}), maxGap: args.maxGap ?? 8, surfaceMode: args.surfaceMode ?? 'visible_envelope',
        scoringMode: args.scoringMode ?? 'ysm_artistic', preserveOuterContour, preferInset: args.preferInset !== false,
        targetInset: args.targetInset ?? 0.005, maxExternalProtrusion, maxProtrusion: maxExternalProtrusion,
        minGapCoverage: args.minGapCoverage ?? (args.mode === 'lining' ? 0.55 : 0.82),
        maxNeighborPenetration: args.maxNeighborPenetration ?? null, allowVisibleOverlap: args.allowVisibleOverlap === true,
        maxCubeCount: args.maxCubeCount ?? 3, allowInternalOverlap: args.allowInternalOverlap !== false,
        allowSourceResize: args.allowSourceResize === true, allowAsymmetricTrim: args.allowAsymmetricTrim !== false,
        maxTrim: args.maxTrim ?? 1.5, syncTrims: args.syncTrims !== false};
}

function measureGap(parts, profile, limits) {
    const startOffset = Math.max(0.025, limits.maxExternalProtrusion + CONTACT);
    let totalArea = 0;
    let visibleGapArea = 0;
    let insetError = 0;
    let maxInset = 0;
    const misses = [];
    for (const target of profile.targets) {
        const {point, normal, depth, area} = target;
        const origin = point.clone().addScaledVector(normal, startOffset);
        const inward = normal.clone().negate();
        const rayLength = startOffset + Math.max(depth, profile.thickness) + CONTACT;
        const distance = Math.min(...parts.map(part => rayBox(part.geometry, origin, inward, rayLength)));
        totalArea += area;
        if (!Number.isFinite(distance)) {
            visibleGapArea += area;
            misses.push(target);
        } else {
            const inset = distance - startOffset;
            maxInset = Math.max(maxInset, inset);
            if (limits.preferInset) insetError += area * Math.abs(inset - limits.targetInset);
        }
    }
    return {totalArea, visibleGapArea, maxInset, insetError: insetError / Math.max(totalArea * profile.thickness, CONTACT), misses};
}

function evaluateCombination(parts, seam, envelope, profile, anchors, trims, args, strategy) {
    const limits = args.limits;
    const {maxProtrusion, minGapCoverage} = limits;
    const weights = {...WEIGHTS, ...SCORE_MODES[limits.scoringMode], ...args.weights};
    const sum = key => parts.reduce((result, part) => result + part[key], 0);
    const blocker = [];
    const covered = envelope.targets.reduce((total, target) => total + (parts.some(piece =>
        pointBoxDepth(piece.geometry, target.point) >= -CONTACT) ? target.weight : 0), 0);
    const volumeCoverage = envelope.weight ? covered / envelope.weight : 0;
    const visibleGap = measureGap(parts, profile, limits);
    const visibleGapRatio = visibleGap.totalArea ? visibleGap.visibleGapArea / visibleGap.totalArea : 0;
    const usesVisibleCoverage = limits.surfaceMode === 'visible_envelope' && visibleGap.totalArea > CONTACT;
    const gapCoverage = usesVisibleCoverage ? 1 - visibleGapRatio : volumeCoverage;
    const extrema = parts.reduce((best, part) => part.maximum > best.maximum ? part : best);
    const chain = parts.slice(1).map((part, i) => separatingAxes(parts[i].geometry, part.geometry, CONTACT));
    const connected = parts.some(part => part.mounted.includes(seam.boxes[0].id)) &&
        parts.some(part => part.mounted.includes(seam.boxes[1].id)) && chain.every(sat => sat.intersects);
    const anchorMisses = [];
    for (const box of seam.boxes) {
        const anchor = anchors.get(box.id);
        if (!anchor) continue;
        const points = anchorIndices(box, anchor).map(index => box.vertices[index]);
        if (anchor.type === 'edge') points.push(sample(...points, 0.5));
        if (anchor.type === 'face') {
            const center = box.faces.find(face => face.id === anchor.id).center;
            points.push(center, ...points.map(point => sample(point, center, 0.5)));
        }
        if (!points.some(point => parts.some(part => pointBoxDepth(part.geometry, point) >= -Math.max(CONTACT, maxProtrusion)))) {
            anchorMisses.push(`${box.id}/${anchor.id}`);
        }
    }
    if (gapCoverage + EPS < minGapCoverage) blocker.push(usesVisibleCoverage ? 'VISIBLE_GAP_LIMIT' : 'INSUFFICIENT_GAP_COVERAGE');
    if (extrema.maximum > maxProtrusion + CONTACT) blocker.push('PROTRUSION_LIMIT');
    if (args.intent && parts.some(part => !(Math.abs(part.actualOffset - part.requestedOffset) <= EPS))) blocker.push('OFFSET_MISMATCH');
    if (!connected) blocker.push('NO_CONTINUOUS_CONTACT');
    if (anchorMisses.length) blocker.push('ANCHOR_NOT_COVERED');
    if (!limits.allowInternalOverlap && (parts.some(part => part.hasOverlap) || chain.some(sat => sat.hasVolume))) blocker.push('OVERLAP_NOT_ALLOWED');
    const visibleOverlap = sum('visibleOverlap');
    const neighborLimit = limits.maxNeighborPenetration ?? (limits.surfaceMode === 'geometric_envelope' ? 0.02 : Infinity);
    if (parts.some(part => part.foreignDepth > neighborLimit + CONTACT) || (!limits.allowVisibleOverlap && visibleOverlap > CONTACT)) {
        blocker.push('NEARBY_GEOMETRY_COLLISION');
    }
    if (parts.some(part => !part.legalSize)) blocker.push('CUBE_SIZE_LIMIT');
    const averages = key => sum(key) / parts.length;
    const internalOverlap = averages('internal');
    const scoreBreakdown = {
        coverage: weights.coverage * (1 - gapCoverage), volumetricCoverage: Number(usesVisibleCoverage) * (1 - volumeCoverage),
        protrusion: weights.protrusion * extrema.maximum / Math.max(0.1, maxProtrusion),
        visibleGap: weights.visibleGap * visibleGapRatio, overlap: weights.overlap * internalOverlap,
        cubeCount: weights.cubeCount * parts.length, thickness: weights.thickness * averages('thicknessError'),
        contour: weights.contour * averages('contour'), uvDensity: weights.uvDensity * averages('uvDensityError'),
        occlusion: weights.occlusion * visibleOverlap / Math.max(visibleGap.totalArea, profile.thickness, CONTACT),
        zFighting: weights.zFighting * sum('zFighting') / Math.max(visibleGap.totalArea, profile.thickness, CONTACT),
        inset: weights.inset * visibleGap.insetError,
        sourceResize: weights.sourceResize * trims.filter(trim => !trim.accessoryFor).reduce((total, trim) => total + trim.amount, 0),
        contact: Number(!connected) * 2 + anchorMisses.length,
    };
    const score = Object.values(scoreBreakdown).reduce((total, value) => total + value, 0);
    return {parts, trims, seam, strategy, score, scoreBreakdown, blocker, gapCoverage, volumeCoverage, visibleGap, visibleOverlap,
        maxProtrusion: extrema.maximum, peak: extrema.peak, peakKind: extrema.peakKind, peakNormal: extrema.peakNormal,
        profile, envelope, internalOverlap, hidden: averages('hidden'), connected, anchorMisses, targetSamples: envelope.targets.length,
        surfaceSamples: sum('sampleCount')};
}

function shorten(box, axis, fixedIndex, worldAmount) {
    const cube = box.cube;
    if (cube.locked || (cube.stretch?.[axis] ?? 1) !== 1) return null;
    const fixedTo = Boolean(fixedIndex & (1 << axis));
    const from = [...cube.from];
    const to = [...cube.to];
    const scale = box.matrix.elements.slice(axis * 4, axis * 4 + 3);
    const worldScale = Math.hypot(...scale);
    const length = Math.abs(to[axis] - from[axis]);
    const amount = worldAmount / worldScale;
    if (!Number.isFinite(amount) || amount < CONTACT || amount >= length - CONTACT) return null;
    const sign = Math.sign(to[axis] - from[axis]);
    if (fixedTo) from[axis] += sign * amount;
    else to[axis] -= sign * amount;
    const spec = {...cube, from, to, origin: [...cube.origin], rotation: [...cube.rotation]};
    const replacement = {...specGeometry(spec, cube.parent), id: box.id, cube};
    const start = uninflatedWorldVertices(box)[fixedIndex];
    const finish = uninflatedWorldVertices(replacement)[fixedIndex];
    if (start.distanceTo(finish) > CONTACT || box.worldPivot.distanceTo(replacement.worldPivot) > CONTACT) return null;
    let plan;
    try {
        plan = modelingPreparers.resize_from_anchor({source: box.id, axis: `local_${XYZ[axis]}`, amount: -amount,
            anchor: {type: 'side', side: fixedTo ? 'to' : 'from'}, preserveUVScale: !cube.box_uv || Format.optional_box_uv});
    } catch (error) {
        if (['CUBE_SIZE_LIMIT', 'UV_OUT_OF_BOUNDS', 'GEOMETRY_MISMATCH'].includes(error.code)) return null;
        throw error;
    }
    return {box: replacement, cube, spec, amount: worldAmount, localAmount: amount, axis,
        fixedVertex: `v${fixedIndex}`, fixedPosition: coords(start), plan};
}

function attachedTrims(box, end, scene) {
    const axis = end.widthAxis;
    const pivot = box.worldPivot;
    const fromTo = uninflatedWorldVertices(box);
    const low = Math.min(...fromTo.map(point => point.dot(box.axes[axis])));
    const high = Math.max(...fromTo.map(point => point.dot(box.axes[axis])));
    const section = [0, 1, 2].filter(index => index !== axis);
    return scene.flatMap(peer => {
        if (peer.cube.parent !== box.cube.parent || peer.worldPivot.distanceTo(pivot) > 0.002 ||
            Math.abs(peer.axes[axis].dot(box.axes[axis])) < 0.9999 || boundsDistance(box.bounds, peer.bounds) > 0.03) return [];
        const narrow = section.some(index => peer.dimensions.getComponent(index) < box.dimensions.getComponent(index) * 0.45);
        const compact = section.every(index => peer.dimensions.getComponent(index) <= box.dimensions.getComponent(index) * 1.2);
        if (!narrow || !compact) return [];
        const verts = uninflatedWorldVertices(peer);
        const along = verts.map(point => point.dot(box.axes[axis]));
        const tolerance = Math.max(0.015, (high - low) * 0.025);
        if (Math.abs(Math.min(...along) - low) > tolerance || Math.abs(Math.max(...along) - high) > tolerance) return [];
        const anchor = end.face.normal.dot(verts[1 << axis].clone().sub(verts[0])) > 0 ? 0 : 1 << axis;
        return [{peer, axis, anchor}];
    });
}

function trimVariations(seam, anchors, pinned, scene, args) {
    const limits = args.limits;
    const offered = args.trimAmounts ? [] : [{seam, trims: [], scene}];
    if (!limits.allowSourceResize) return offered;
    const ends = seam.boxes.map((box, i) => {
        const pivot = pinned.get(box.id)?.pivot ?? lowerPivotCorner(box);
        const end = freeEndFace(box, pivot);
        const anchor = anchors.get(box.id);
        if (!end || end.face.id !== seam.panels[i].face.id || anchor && anchorIndices(box, anchor).some(index => end.face.vertices.includes(index))) return null;
        return {pivot, end, attachments: limits.syncTrims ? attachedTrims(box, end, scene) : []};
    });
    const common = Math.min(limits.maxTrim, ...seam.boxes.map((box, i) => ends[i] ?
        box.dimensions.getComponent(ends[i].end.widthAxis) * 0.45 : limits.maxTrim));
    const symmetric = [0.08, 0.15, 0.3, 0.5, 0.75, 1].map(t => [t, t]);
    const asymmetric = [[0.15, 0], [0, 0.15], [0.38, 0], [0, 0.38], [0.75, 0], [0, 0.75],
        [0.15, 0.5], [0.5, 0.15], [0.3, 0.7], [0.7, 0.3]];
    const fractions = limits.allowAsymmetricTrim ? [...symmetric, ...asymmetric] : symmetric;
    if (args.authorSeed?.trimFractions && (limits.allowAsymmetricTrim || args.authorSeed.trimFractions[0] === args.authorSeed.trimFractions[1])) {
        fractions.push(args.authorSeed.trimFractions);
    }
    const amounts = args.trimAmounts ? [args.trimAmounts] : fractions.map(pair => pair.map(t => common * t));
    const prepared = new Map();
    for (const pair of amounts) {
        const trims = [];
        let valid = true;
        for (const [i, amount] of pair.entries()) {
            if (amount === 0) continue;
            const key = `${i}/${amount}`;
            if (!prepared.has(key)) {
                const item = ends[i];
                const box = seam.boxes[i];
                const primary = item && shorten(box, item.end.widthAxis, item.pivot.index, amount);
                const linked = primary ? item.attachments.map(({peer, axis, anchor}) => {
                    const trim = shorten(peer, axis, anchor, amount);
                    return trim && {...trim, accessoryFor: box.id};
                }) : [];
                prepared.set(key, primary && linked.every(Boolean) ? [primary, ...linked] : null);
            }
            const plans = prepared.get(key);
            if (!plans || plans.some(plan => trims.some(trim => trim.cube === plan.cube))) {
                valid = false;
                break;
            }
            trims.push(...plans);
        }
        if (!valid) continue;
        const replace = box => trims.find(trim => trim.cube === box.cube)?.box ?? box;
        const current = trims.length ? matchingPanels(...seam.boxes.map(replace), anchors, pinned, args) : seam;
        if (current) offered.push({seam: current, trims, scene: scene.map(replace)});
    }
    return offered;
}

function findSeam(boxes, anchors, pinned, args) {
    let best;
    for (let first = 0; first < boxes.length; first++) {
        for (let second = first + 1; second < boxes.length; second++) {
            const pair = [boxes[first], boxes[second]];
            if ([...anchors.keys(), ...args.referenceMap.keys()].some(id => !pair.some(box => box.id === id))) continue;
            if (sharedLowerCorners(...pair).length && !anchors.size) continue;
            if (boundsDistance(pair[0].bounds, pair[1].bounds) > (args.maxGap ?? 8)) continue;
            const seam = matchingPanels(...pair, anchors, pinned, args);
            if (seam && (!best || seam.score > best.score)) best = seam;
        }
    }
    return best;
}

function manualFrame(rotation, parent, label, base) {
    const order = Format.euler_order || 'ZYX';
    const relative = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation.map(value => value * Math.PI / 180), order));
    const basis = base ? new THREE.Matrix4().makeBasis(base.x, base.y, base.z).multiply(relative) : relative;
    const axes = [0, 1, 2].map(index => new THREE.Vector3().setFromMatrixColumn(basis, index));
    const euler = new THREE.Euler().setFromRotationMatrix(basis, order);
    return {label, x: axes[0], y: axes[1], z: axes[2],
        rotation: base ? [euler.x, euler.y, euler.z].map(value => value * 180 / Math.PI) : rotation,
        worldToParent: parentMatrix(parent, {pose: 'edit'}).invert()};
}

function constraintLoss(proposal, limits) {
    const collision = proposal.blocker.includes('NEARBY_GEOMETRY_COLLISION') ?
        proposal.visibleOverlap / Math.max(proposal.visibleGap.totalArea, proposal.profile.thickness, CONTACT) +
        Math.max(0, ...proposal.parts.map(part => part.foreignDepth - (limits.maxNeighborPenetration ?? Infinity))) : 0;
    return proposal.score + 120 * Math.max(0, proposal.maxProtrusion - limits.maxExternalProtrusion) + 80 * collision +
        100 * Math.max(0, limits.minGapCoverage - proposal.gapCoverage) +
        proposal.blocker.filter(blocker => !['PROTRUSION_LIMIT', 'NEARBY_GEOMETRY_COLLISION', 'VISIBLE_GAP_LIMIT',
            'INSUFFICIENT_GAP_COVERAGE'].includes(blocker)).length * 40;
}

function refineProposal(seed, anchors, parent, args) {
    const {seam, profile, envelope} = seed;
    let solution = seed;
    const evaluated = [];
    for (const step of [0.18, 0.12, 0.08, 0.05, 0.03, 0.016, 0.007]) {
        const variants = [];
        for (const [index, part] of solution.parts.entries()) {
            for (const axis of [0, 1, 2]) {
                const axisScale = Math.hypot(...part.geometry.matrix.elements.slice(axis * 4, axis * 4 + 3));
                const width = part.spec.to[axis] - part.spec.from[axis];
                const delta = Math.min(width * 0.25, step * Math.max(0.3, profile.thickness) / axisScale);
                for (const side of ['from', 'to']) {
                    for (const sign of [1, -1]) {
                        const spec = {...part.spec, [side]: [...part.spec[side]]};
                        spec[side][axis] += sign * (side === 'from' ? 1 : -1) * delta;
                        const geometry = specGeometry(spec, parent);
                        if (geometry.rank !== 3 || geometry.dimensions.getComponent(axis) <= CONTACT) continue;
                        const replacement = measurePiece({...part, spec, geometry}, seam, envelope, profile, args);
                        const parts = solution.parts.map((item, i) => i === index ? replacement : item);
                        variants.push(evaluateCombination(parts, seam, envelope, profile, anchors, solution.trims, args, solution.strategy));
                    }
                }
            }
        }
        const best = variants.reduce((current, next) => constraintLoss(next, args.limits) < constraintLoss(current, args.limits) ? next : current, solution);
        if (best !== solution) evaluated.push(best);
        solution = best;
    }
    return evaluated;
}

function search(seam, anchorMap, pinned, parent, scene, args) {
    const {maxCubeCount, allowInternalOverlap, preferInset, surfaceMode} = args.limits;
    const measured = [];
    const variations = trimVariations(seam, anchorMap, pinned, scene, args);
    const full = [0, 1];
    const course = (width, height) => ({width, height});
    const twoColumns = [course([0, 0.5], full), course([0.5, 1], full)];
    const twoRows = [course(full, [0, 0.5]), course(full, [0.5, 1])];
    const details = [
        [course([0, 0.75], full), course([0.75, 1], full)],
        [course(full, [0, 0.25]), course(full, [0.25, 1])],
    ];
    const threeCourses = [PARTITIONS[3].map(width => course(width, full)), PARTITIONS[3].map(height => course(full, height)),
        [course([0, 0.5], [0, 0.5]), course([0.5, 1], [0, 0.5]), course(full, [0.5, 1])],
        [course(full, [0, 0.5]), course([0, 0.5], [0.5, 1]), course([0.5, 1], [0.5, 1])]];
    for (const {seam: current, trims, scene: localScene} of variations) {
        const envelope = gapEnvelope(current, localScene);
        if (!envelope.targets.length) continue;
        const profile = surfaceProfile(current, localScene, args);
        const frames = args.candidateRotation ? [manualFrame(args.candidateRotation, parent, 'manual_rotation')] : candidateFrames(current, parent);
        if (!frames.length) continue;
        const author = args.authorSeed;
        const authorFrame = author && Format.rotate_cubes && !args.candidateRotation ?
            manualFrame(author.relativeRotation, parent, 'author_demonstration', frames.find(frame => frame.label === 'bisector') ?? frames[0]) : null;
        const options = [
            {padding: 0.006, clip: 0, thickness: 1, inset: 0, recess: 0},
            {padding: 0.025, clip: 0, thickness: 1.15, inset: 0.55, recess: 0, preferInset},
            {padding: 0.025, clip: 0, thickness: 1.08, inset: 1, recess: 0, preferInset},
            {padding: 0.045, clip: 0.025, thickness: 0.85, inset: 0.65, recess: 0.04, fitOuterHeight: true, preferInset},
            {padding: 0.02, clip: 0.05, thickness: 1.05, inset: 1, recess: 0, fitOuterHeight: true, preferInset},
        ];
        if (args.mode === 'lining') options.splice(0, options.length,
            {padding: 0.05, clip: 0, thickness: 0.85, inset: 0.35, recess: 0.16, preferInset},
            {padding: 0.05, clip: 0.02, thickness: 0.85, inset: 0.65, recess: 0.12, preferInset});
        if (args.mode === 'decorative') options.splice(0, options.length,
            {padding: 0.025, clip: 0, thickness: 1.1, inset: 0.12, recess: -0.075},
            {padding: 0.04, clip: 0, thickness: 1, inset: 0.35, recess: -0.04}, options[1]);
        for (const scope of [0.3, 0.45, 0.68, 0.85]) if (preferInset && surfaceMode === 'visible_envelope' && !['lining', 'decorative'].includes(args.mode)) {
            options.push({padding: 0.035, clip: 0.065, thickness: scope, inset: 1, recess: -0.015, fitOuterHeight: true, preferInset});
        }
        if (args.intent) {
            const [min, max] = args.offsetRange;
            const count = min === max ? 1 : Math.max(3, args.candidateCount ?? 3);
            const sign = args.intent === 'raised_pleat' ? 1 : -1;
            const bases = [options[0], {...options[0], thickness: 0.75, fitOuterHeight: true}, ...options.slice(1).filter(option => option.clip > 0)];
            options.length = 0;
            for (let i = 0; i < count; i++) {
                const offset = sign * (count === 1 ? min : min + (max - min) * i / (count - 1));
                for (const base of bases) options.push({...base, normal: profile.outward, offset});
            }
        }
        const cached = new Map();
        const evaluate = (strategy, placements, option) => {
            const parts = [];
            for (const {width, height, frame} of placements) {
                const key = JSON.stringify([width, height, frame.label, option]);
                if (!cached.has(key)) {
                    const piece = pieceFor(current, {width, height}, frame, option, parent, args);
                    cached.set(key, piece && measurePiece(piece, current, envelope, profile, args));
                }
                const part = cached.get(key);
                if (!part) return;
                parts.push(part);
            }
            measured.push(evaluateCombination(parts, current, envelope, profile, anchorMap, trims, args, strategy));
        };
        const whole = frame => [{width: full, height: full, frame}];
        const fitPatch = ({width, height}) => {
            const w = (width[0] + width[1]) / 2;
            const h = (height[0] + height[1]) / 2;
            const transform = frames[0].worldToParent;
            const across = seamPoint(current.panels, width[1], h, 0).sub(seamPoint(current.panels, width[0], h, 0)).transformDirection(transform);
            const rise = seamPoint(current.panels, w, height[1], 0).sub(seamPoint(current.panels, w, height[0], 0)).transformDirection(transform);
            across.addScaledVector(rise, -across.dot(rise)).normalize();
            const normal = across.clone().cross(rise).normalize();
            if (normal.lengthSq() < 0.5) return frames[0];
            const order = Format.euler_order || 'ZYX';
            const euler = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, rise, normal), order);
            return {label: `surface_patch_${w}_${h}`, x: across, y: rise, z: normal,
                rotation: [euler.x, euler.y, euler.z].map(value => value * 180 / Math.PI), worldToParent: transform};
        };
        const localPlacements = courses => courses.map(range => ({...range, frame: fitPatch(range)}));
        if (args.mode !== 'double') {
            for (const frame of frames) {
                for (const [index, option] of options.entries()) {
                    const strategy = !args.intent && index > 0 && surfaceMode === 'visible_envelope' && !args.candidateRotation ? 'inset' : frame.label;
                    evaluate(strategy, whole(frame), option);
                }
            }
            if (authorFrame) evaluate('author_demonstration', whole(authorFrame), {...options[0], thickness: author.thicknessScale,
                inset: author.insetScale, pivotVertex: author.pivotVertex, preferInset});
        }
        if (maxCubeCount < 2 || ['single', 'lining', 'decorative'].includes(args.mode)) continue;
        const canFitPatches = surfaceMode === 'visible_envelope' && Format.rotate_cubes && !args.candidateRotation;
        const left = frames.find(frame => frame.label === 'source_a') ?? frames[0];
        const right = frames.find(frame => frame.label === 'source_b') ?? frames[0];
        const bisector = frames.find(frame => frame.label === 'bisector') ?? frames[0];
        const middle = frames.filter(frame => ['bridge', 'bisector', 'local_bridge_2', 'local_bridge_3'].includes(frame.label));
        const assign = (courses, frames) => courses.map((range, i) => ({...range, frame: frames[i]}));
        const folds = [[left, right], [right, left], [bisector, bisector], ...middle.map(frame => [frame, frame])];
        const detail = [[bisector, right], [left, bisector], [bisector, bisector]];
        const localPairs = canFitPatches ? [localPlacements(twoColumns), localPlacements(twoRows)] : [];
        const localDetails = canFitPatches ? details.map(localPlacements) : [];
        const localTriples = canFitPatches && maxCubeCount === 3 && args.mode !== 'double' ? threeCourses.map(localPlacements) : [];
        for (const option of options) {
            for (const pair of localPairs) evaluate('double_fold', pair, option);
            for (const frames of folds) {
                evaluate('double_fold', assign(twoColumns, frames), option);
                if (surfaceMode === 'visible_envelope') evaluate('double_fold', assign(twoRows, frames), option);
            }
            if (!allowInternalOverlap) continue;
            for (const pair of localDetails) evaluate('main_and_detail', pair, option);
            for (const frames of detail) {
                for (const courses of details) evaluate('main_and_detail', assign(courses, frames), option);
            }
            if (maxCubeCount === 3 && args.mode !== 'double') {
                for (const triple of localTriples) evaluate('three_section', triple, option);
                for (const frame of [bisector, ...middle]) {
                    for (const courses of threeCourses.slice(0, 2)) evaluate('three_section', assign(courses, [frame, frame, frame]), option);
                }
            }
        }
    }
    const openPatch = profile => profile.visibleGap.totalArea > CONTACT;
    if (!args.intent && surfaceMode === 'visible_envelope' && allowInternalOverlap) {
        const bestFit = measured.find(proposal => !proposal.blocker.length && proposal.gapCoverage >= 1 - EPS && openPatch(proposal));
        if (!bestFit) {
            const ranked = [...measured].sort((a, b) => constraintLoss(a, args.limits) - constraintLoss(b, args.limits));
            const seeds = distinctProposals(ranked, variations.length > 1 ? 12 : 5);
            for (const seed of seeds) measured.push(...refineProposal(seed, anchorMap, parent, args));
        }
    }
    const summarize = (proposals, examinedCount, strategies, validatedCount) => ({
        proposals: proposals.sort((a, b) => a.score - b.score), examinedCount, strategies, validatedCount,
    });
    const strategies = [...new Set(measured.map(proposal => proposal.strategy))];
    if (surfaceMode !== 'visible_envelope') return summarize(measured, measured.length, strategies, measured.length);
    const ranked = measured.sort((a, b) => Number(Boolean(a.blocker.length)) - Number(Boolean(b.blocker.length)) || a.score - b.score);
    const denseProfiles = new Map();
    const shortlist = distinctProposals(ranked, 70, true);
    const finalists = shortlist.map(proposal => {
        if (!denseProfiles.has(proposal.profile)) denseProfiles.set(proposal.profile,
            surfaceProfile(proposal.seam, proposal.profile.context.slice(2), args, 13));
        return evaluateCombination(proposal.parts, proposal.seam, proposal.envelope,
            denseProfiles.get(proposal.profile), anchorMap, proposal.trims, args, proposal.strategy);
    });
    if (!args.intent && allowInternalOverlap && !finalists.some(proposal => !proposal.blocker.length && proposal.gapCoverage > 0.97)) {
        const rankedFinalists = [...finalists].sort((a, b) => constraintLoss(a, args.limits) - constraintLoss(b, args.limits));
        for (const seed of distinctProposals(rankedFinalists, 4)) finalists.push(...refineProposal(seed, anchorMap, parent, args));
    }
    return summarize(finalists, measured.length, strategies, finalists.length);
}

function pinnedCorners(boxes, context) {
    const matches = new Map();
    for (const box of boxes) {
        const pivot = lowerPivotCorner(box);
        if (!pivot) continue;
        for (const peer of context) {
            if (box === peer || peer.id === box.id || !peer.bounds.clone().expandByScalar(0.02).containsPoint(pivot.point)) continue;
            const match = sharedLowerCorners(box, peer).find(item => item.fold === box.id);
            if (!match) continue;
            const previous = matches.get(box.id);
            if (!previous || match.distance < previous.match.distance) matches.set(box.id, {pivot, match});
        }
    }
    return matches;
}

function forcedTextureId(parent) {
    if (Format.per_group_texture && parent?.texture) return parent.texture;
    return Format.single_texture ? globalThis.Texture?.getDefault?.()?.uuid : undefined;
}

function plannedGroup(args, parent) {
    if (!args.newGroup) return null;
    return {name: args.newGroup, origin: parentOffset(parent), rotation: [0, 0, 0],
        ...(Format.per_group_texture && parent?.texture && {texture: parent.texture})};
}

function appearance(part, sources, args, requiredTexture) {
    const source = sources.reduce((best, current) =>
        current.center.distanceToSquared(part.geometry.center) < best.center.distanceToSquared(part.geometry.center) ? current : best);
    const materials = [source, ...sources.filter(box => box !== source)];
    const faces = {};
    const references = [];
    const share = (args.uvMode ?? 'inherit_density') !== 'none';
    for (const face of part.geometry.faces) {
        const candidates = materials.flatMap(owner => owner.faces.map(worldFace => ({owner, worldFace, face: owner.cube.faces?.[worldFace.id]})));
        const valid = candidates.filter(item => item.face && item.face.texture !== null && item.face.enabled !== false &&
            (!requiredTexture || (item.face.getTexture?.()?.uuid ?? item.face.texture) === requiredTexture) &&
            (item.owner.cube.box_uv || (item.face.uv?.length === 4 && item.face.uv[0] !== item.face.uv[2] && item.face.uv[1] !== item.face.uv[3])));
        valid.sort((a, b) => (Number(b.owner === source) - Number(a.owner === source)) * 0.15 +
            b.worldFace.normal.dot(face.normal) - a.worldFace.normal.dot(face.normal));
        const reference = valid[0];
        if (!share || !reference) continue;
        faces[face.id] = {texture: reference.face.texture, uv: [...(reference.face.uv ?? [0, 0, 0, 0])],
            rotation: reference.face.rotation ?? 0};
        if (reference.face.getTexture?.() || globalThis.Texture?.all?.some(texture => texture.uuid === reference.face.texture)) {
            references.push({face: face.id, referenceCube: reference.owner.cube, referenceFace: reference.worldFace.id});
        }
    }
    return {spec: {...part.spec, ...((Format.box_uv && !Format.optional_box_uv) ? {
        box_uv: true, uv_offset: [...(source.cube.uv_offset ?? [0, 0])],
    } : {box_uv: false}), faces, color: args.color ?? source.cube.color, shade: source.cube.shade}, references};
}

function planIndependentUV(descriptors, parent, options) {
    const detached = descriptors.map(descriptor => new Cube(descriptor.spec));
    const faces = descriptors.flatMap((descriptor, i) => descriptor.references.map(reference => ({cube: detached[i], parent, ...reference})));
    const uv = prepareFaceUvInheritance({faces, layout: 'independent', allowAtlasGrowth: false, ...options});
    return {detached, uv};
}

function prepareAppearance(proposal, args, parent) {
    const mode = args.uvMode ?? 'inherit_density';
    const renderSpecs = texture => proposal.parts.map(part => appearance(part, proposal.seam.boxes, args, texture));
    const shared = () => {
        const required = forcedTextureId(parent);
        const descriptors = renderSpecs(required);
        const mismatch = required && descriptors.some(item => !Object.keys(item.spec.faces).length);
        return {descriptors, warnings: mismatch ? ['目标父级绑定的贴图与来源不同，无法直接共享 UV。'] : [],
            blocking: mismatch ? 'SHARED_TEXTURE_MISMATCH' : undefined, mode: 'share'};
    };
    if (mode === 'none') return {descriptors: renderSpecs(), warnings: [], mode};
    if (mode === 'share') return shared();
    const descriptors = renderSpecs();
    const used = descriptors.reduce((total, item) => total + item.references.length, 0);
    if (!used) {
        const fallback = shared();
        fallback.warnings.push('没有可用的参考纹理，补块可沿用来源颜色。');
        if (mode === 'independent') fallback.blocking = 'UV_REFERENCE_UNAVAILABLE';
        return fallback;
    }
    const uvOptions = {padding: args.uvPadding ?? 1, copyPixels: args.copyPixels ?? true};
    const {uv} = planIndependentUV(descriptors, parent, uvOptions);
    if (!uv.ok) {
        const fallback = shared();
        fallback.warnings.push(`独立 UV 规划未完成（${uv.code}）。${uv.error}`);
        if (mode === 'independent') fallback.blocking = uv.code;
        return fallback;
    }
    return {descriptors, uv, uvOptions, mode: 'independent', warnings: []};
}

function captureBounds(proposal) {
    const bounds = new THREE.Box3();
    for (const box of [...proposal.profile.context, ...proposal.parts.map(part => part.geometry)]) bounds.union(box.bounds);
    return bounds.expandByScalar(0.05);
}

function cubeFingerprint(box) {
    const cube = box.cube;
    return [box.id, cube.parent?.uuid ?? 'root', cube.parent?.texture, cube.from, cube.to, cube.origin, cube.rotation, cube.inflate ?? 0,
        cube.stretch, !!cube.rescale, cube.box_uv, cube.uv_offset, !!cube.mirror_uv, !!cube.locked, cube.visibility,
        cube.color, cube.shade, box.matrix.elements,
        Object.entries(cube.faces ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([id, face]) =>
            [id, face.uv, face.rotation, face.texture, face.enabled])];
}

function readSignature(entry) {
    const active = Cube.all;
    if (isGroup(entry.parent) && (!Group.all.includes(entry.parent) || entry.parent.locked)) {
        throw modelError('CANDIDATE_STALE', '补块的目标骨骼已删除或锁定。');
    }
    if (entry.sourceCubes.some(cube => !active.includes(cube))) throw modelError('CANDIDATE_STALE', '候选的来源方块已不存在。');
    const geometryList = active.filter(cube => isVisible(cube) || entry.sourceCubes.includes(cube)).map(geometry);
    const contents = geometryList.filter(box => entry.sourceCubes.includes(box.cube) || box.bounds.intersectsBox(entry.bounds));
    contents.sort((a, b) => a.id.localeCompare(b.id));
    return JSON.stringify([parentMatrix(entry.parent, {pose: 'edit'}).elements, parentOffset(entry.parent),
        forcedTextureId(entry.parent), Format.id, Format.euler_order, Format.bone_rig, Format.rotate_cubes,
        Format.per_group_texture, Format.single_texture, contents.map(cubeFingerprint)]);
}

function freshCandidate(entry, args = {}) {
    if (entry.project !== globalThis.Project) throw modelError('PROJECT_CHANGED', '候选属于其他 Blockbench 工程。');
    checkProject({...args, modes: ['edit']});
    const state = projectState();
    if (state.projectId !== entry.state.projectId || state.revision !== entry.state.revision) {
        throw modelError('CANDIDATE_STALE', '工程在预览后已修改，请重新拟合候选。',
            {candidateId: entry.id, previewRevision: entry.state.revision, currentRevision: state.revision});
    }
    if (!STAGED.has(entry.id) || readSignature(entry) !== entry.signature) {
        throw modelError('CANDIDATE_STALE', '候选的来源、周围几何或目标骨骼已改变，请重新拟合。', {candidateId: entry.id});
    }
    return state;
}

function lookupCandidate(id) {
    const candidate = STAGED.get(id);
    if (!candidate) throw modelError('CANDIDATE_NOT_FOUND', '找不到可应用的补块候选，请重新预览。', {candidateId: id});
    return candidate;
}

export function resetGapCandidates() {
    STAGED.clear();
}

function stage(entry) {
    entry.signature = readSignature(entry);
    STAGED.set(entry.id, entry);
    while (STAGED.size > MAX_STAGED) STAGED.delete(STAGED.keys().next().value);
}

export function prepareGapCandidate(args) {
    const entry = lookupCandidate(args.candidateId);
    const state = freshCandidate(entry, args);
    const appearancePlan = entry.appearance;
    // 每次提交准备都用新的离体方块和当前图集，失败回滚后可以重新使用候选。
    const {detached, uv} = appearancePlan.uvOptions
        ? planIndependentUV(appearancePlan.descriptors, entry.groupSpec ?? entry.parent, appearancePlan.uvOptions) : {};
    if (uv && !uv.ok) throw modelError(uv.code, uv.error, uv);
    const trimPlans = entry.proposal.trims.map(trim => trim.plan);
    return {
        elements: [...new Set([...trimPlans.flatMap(plan => plan.elements), ...(uv?.elements ?? [])])],
        groups: [], textures: uv?.textures ?? [], outliner: true, bitmap: Boolean(uv?.bitmap), uv_mode: Boolean(uv?.uv_mode),
        apply(tx) {
            freshCandidate(entry, args);
            for (const [i, trim] of entry.proposal.trims.entries()) {
                trimPlans[i].apply(tx);
                if (geometry(trim.cube).vertices.some((point, index) => point.distanceTo(trim.box.vertices[index]) > 0.002)) {
                    throw modelError('CANDIDATE_GEOMETRY_CHANGED', '缩短后的方块与预览世界坐标不一致，已撤回本次修改。');
                }
            }
            const parent = entry.groupSpec ? tx.createGroup(entry.groupSpec, entry.parent) : entry.parent;
            const cubes = appearancePlan.descriptors.map(({spec}, i) => tx.createCube(detached?.[i] ?? spec, parent));
            for (const [i, cube] of cubes.entries()) {
                const expected = entry.proposal.parts[i].geometry;
                const actual = geometry(cube);
                if (actual.vertices.some((point, index) => point.distanceTo(expected.vertices[index]) > 0.002)) {
                    throw modelError('CANDIDATE_GEOMETRY_CHANGED', '创建的方块与预览世界坐标不一致，已撤回本次修改。');
                }
            }
            uv?.apply(tx);
            tx.afterCommit(() => STAGED.delete(entry.id));
            return {ok: true, applied: true, candidateId: entry.id, projectId: state.projectId,
                added: cubes.map(cube => ({id: cube.uuid, name: cube.name, parent: cube.parent?.uuid ?? null})),
                resized: entry.proposal.trims.map(trim => trim.cube.uuid), uvMode: appearancePlan.mode};
        },
    };
}

function commitCandidate(args) {
    const prepared = prepareGapCandidate(args);
    const state = projectState();
    const response = runTransaction('YSM 镶嵌补块', {...prepared,
        projectId: state.projectId, expectedRevision: state.revision,
        operation: {type: 'apply_gap_candidate', candidateId: args.candidateId}}, prepared.apply);
    return {...response, ...projectState()};
}

function discardCandidate(args) {
    const entry = lookupCandidate(args.candidateId);
    if (entry.project !== globalThis.Project) throw modelError('PROJECT_CHANGED', '候选属于其他 Blockbench 工程。');
    const state = checkProject(args);
    STAGED.delete(entry.id);
    return {ok: true, discarded: true, candidateId: entry.id, ...state};
}

function publicSeam(seam, pinned, anchors) {
    return {
        sources: seam.boxes.map(box => box.id), relationship: seam.relation.relationship,
        endFaces: seam.panels.map(panel => panel.face.id),
        referenceFaces: seam.boxes.map((box, i) => ({cube: box.id, face: seam.panels[i].outerFace.id,
            normal: coords(seam.panels[i].outerFace.normal)})),
        anchors: seam.boxes.map((box, i) => anchors.get(box.id) ?? {cube: box.id, type: 'face', id: seam.panels[i].face.id}),
        preservedLowerCorners: seam.boxes.map(box => pinned.get(box.id)?.match).filter(Boolean),
        outerSeamSamples: seam.seams.map(item => ({fraction: item.height, a: coords(item.start), b: coords(item.end),
            distance: round(item.length), open: item.supported})),
    };
}

function candidateReport(entry, blockers) {
    const {id, proposal, appearance: style} = entry;
    const {profile, visibleGap, peak, peakNormal} = proposal;
    const affected = new Set(visibleGap.misses.flatMap(({point, normal}) => profile.affected(point, normal)));
    for (const part of proposal.parts) {
        for (const face of part.geometry.faces) {
            for (const view of profile.affected(face.center, face.normal)) affected.add(view);
        }
    }
    if (peak) for (const view of profile.affected(peak, peakNormal)) affected.add(view);
    const resizes = proposal.trims.map(trim => ({cube: trim.cube.uuid, axis: `local_${XYZ[trim.axis]}`,
        amount: round(trim.amount), before: {from: [...trim.cube.from], to: [...trim.cube.to]},
        after: {from: trim.spec.from, to: trim.spec.to}, fixedVertex: trim.fixedVertex, fixedPosition: trim.fixedPosition,
        ...(trim.accessoryFor && {accessoryFor: trim.accessoryFor})}));
    const specs = style.descriptors.map(({spec}) => ({name: spec.name, from: spec.from, to: spec.to, origin: spec.origin,
        rotation: spec.rotation, inflate: spec.inflate, color: spec.color}));
    const unresolvedIssues = [...blockers];
    if (visibleGap.visibleGapArea > CONTACT) unresolvedIssues.push('REMAINING_VISIBLE_GAP');
    if (proposal.parts.some(part => part.zFighting > CONTACT)) unresolvedIssues.push('POTENTIAL_COPLANAR_FLICKER');
    return {id, candidateId: blockers.length ? null : id, eligible: !blockers.length, hardConstraintsSatisfied: !blockers.length,
        ...(entry.intent && {intent: entry.intent, actualOffset: round(proposal.parts[0].actualOffset), offsetNormal: coords(profile.outward)}),
        strategy: proposal.strategy, frames: proposal.parts.map(piece => piece.frame), cubeCount: proposal.parts.length,
        gapCoverage: round(proposal.gapCoverage), maxProtrusion: round(proposal.maxProtrusion), maxExternalProtrusion: round(proposal.maxProtrusion),
        protrusionPosition: peak ? coords(peak) : null, internalOverlap: round(proposal.internalOverlap),
        visibleGapArea: round(visibleGap.visibleGapArea), visibleOverlapArea: round(proposal.visibleOverlap),
        affectedViews: profile.views.map(view => view.name).filter(name => affected.has(name)),
        estimatedUvDensityError: round(proposal.parts.reduce((total, part) => total + part.uvDensityError, 0) / proposal.parts.length),
        score: round(proposal.score), scoreBreakdown: Object.fromEntries(Object.entries(proposal.scoreBreakdown).map(([key, value]) => [key, round(value)])),
        connected: proposal.connected, blockers, unresolvedIssues, anchorMisses: proposal.anchorMisses,
        evidence: {method: entry.surfaceMode === 'geometric_envelope' ? 'free_end_cross_sections_and_sat_contacts' : 'visible_envelope_surface_and_ray_samples',
            gapSamples: proposal.targetSamples, volumetricGapCoverage: round(proposal.volumeCoverage),
            protrusionSamples: proposal.surfaceSamples, protrusionSurface: proposal.peakKind ?? null,
            referenceFaces: publicSeam(proposal.seam, new Map(), new Map()).referenceFaces,
            visibleGapSamples: profile.targets.length, referenceGapArea: round(visibleGap.totalArea), maxInset: round(visibleGap.maxInset),
            uncoveredSurfaceSamples: visibleGap.misses.slice(0, 8).map(({point}) => coords(point)),
            occludedSurfaceRatio: round(proposal.hidden),
            contacts: proposal.parts.flatMap((piece, index) => piece.contactEvidence.map(({visibleOcclusion, coplanar, ...contact}) =>
                ({piece: index + 1, ...contact, visibleOcclusion: round(visibleOcclusion), coplanar: round(coplanar)}))),
            maxNeighborPenetration: round(Math.max(...proposal.parts.map(piece => piece.foreignDepth))),
            maxInternalPenetration: round(Math.max(0, ...proposal.parts.flatMap(piece => piece.contactEvidence
                .filter(contact => contact.role === 'seam_source').map(contact => contact.penetrationDepth))))},
        specs, added: specs, sourceResizes: resizes.filter(resize => !resize.accessoryFor),
        accessoryResizes: resizes.filter(resize => resize.accessoryFor), uvMode: style.mode, uv: style.uv?.preview,
        warnings: [...style.warnings], ...(proposal.strategy === 'author_demonstration' && {authorTechnique: entry.authorTechnique}),
    };
}

function renderProposals(entries, cubes, args, framingEntries = entries) {
    const width = args.width ?? 320;
    const height = args.height ?? 300;
    const views = args.views ?? DEFAULT_VIEWS;
    const options = {views, width, height, customView: {direction: args.customView?.direction ?? VIEW_DIRECTIONS.custom},
        layout: 'separate', pose: 'edit'};
    const extraFor = (entry, diagnostic = false) => ({
        candidates: entry.appearance.descriptors.map(({spec}) => ({spec: diagnostic ? {...spec, color: '#ffd16d', faces: {}} : spec, parent: entry.parent})),
        replacements: entry.proposal.trims.map(trim => ({cube: trim.cube, spec: trim.spec, parent: trim.cube.parent})),
        markers: diagnostic ? [
            ...(entry.proposal.peak ? [{position: coords(entry.proposal.peak), label: '凸起', color: '#ff595d'}] : []),
            ...entry.proposal.visibleGap.misses.slice(0, 4).map(({point}) => ({position: coords(point), label: '可见缝隙', color: '#58a7ff'})),
        ] : undefined,
    });
    const allExtras = framingEntries.map(entry => extraFor(entry));
    const candidates = allExtras.flatMap((item, i) => item.candidates.map((candidate, j) =>
        ({...candidate, spec: {...candidate.spec, uuid: `gap-framing-${i}-${j}`}})));
    const fixed = renderComponent(cubes, options, {candidates, framingOnly: true});
    const common = {...options, framing: fixed.framing};
    const baseline = renderComponent(cubes, common, {captureCells: true});
    const columns = [{text: '原始模型', normal: baseline, diagnostic: baseline}];
    for (const [index, entry] of entries.entries()) {
        const normal = renderComponent(cubes, common, {...extraFor(entry), captureCells: true});
        const diagnostic = renderComponent(cubes, common, {...extraFor(entry, true), captureCells: true});
        columns.push({text: `候选 ${entry.column ?? index + 1}`, normal, diagnostic});
    }
    const images = ['normal', 'diagnostic'].map(kind => {
        const canvas = document.createElement('canvas');
        const labels = 24;
        canvas.width = width * columns.length;
        canvas.height = (height + labels) * views.length;
        const ctx = canvas.getContext('2d');
        ctx.font = '14px sans-serif';
        for (const [row, view] of views.entries()) for (const [column, item] of columns.entries()) {
            const x = width * column;
            const y = (height + labels) * row;
            const cell = item[kind].cells?.find(frame => frame.view === view);
            if (!cell) throw modelError('PREVIEW_CELLS_UNAVAILABLE', '未能取得视角画布。');
            ctx.fillStyle = '#171920';
            ctx.fillRect(x, y, width, labels);
            ctx.fillStyle = '#f0f2f6';
            ctx.fillText(`${item.text} · ${view}`, x + 8, y + 16);
            ctx.drawImage(cell.canvas, x, y + labels);
        }
        return {image: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height};
    });
    return {images, framing: common.framing, views};
}

function distinctProposals(proposals, count, preferDifferentStrategies = false) {
    const signatures = new Set();
    const strategies = new Set();
    const firstByStrategy = [];
    const remaining = [];
    for (const proposal of proposals) {
        const signature = JSON.stringify([proposal.parts.map(piece => piece.geometry.vertices.map(point => point.toArray().map(value =>
            Math.round(value * 500)))), proposal.trims.map(trim => [trim.cube.uuid, Math.round(trim.amount * 500)])]);
        if (signatures.has(signature)) continue;
        signatures.add(signature);
        const variant = proposal.parts[0].requestedOffset ?? proposal.strategy;
        if (preferDifferentStrategies && !strategies.has(variant)) {
            strategies.add(variant);
            firstByStrategy.push(proposal);
        } else {
            remaining.push(proposal);
        }
        if (firstByStrategy.length >= count || (!preferDifferentStrategies && remaining.length >= count)) break;
    }
    return [...firstByStrategy, ...remaining].slice(0, count);
}

function similarPreview(a, b) {
    if (a.parts[0].requestedOffset !== b.parts[0].requestedOffset) return false;
    const resolution = 0.03;
    return a.strategy === b.strategy && a.parts.length === b.parts.length && a.trims.length === b.trims.length &&
        Math.abs(a.gapCoverage - b.gapCoverage) <= 0.005 &&
        a.trims.every((trim, index) => trim.cube === b.trims[index].cube && Math.abs(trim.amount - b.trims[index].amount) <= resolution) &&
        a.parts.every((piece, index) => piece.geometry.vertices.every((point, vertex) =>
            point.distanceToSquared(b.parts[index].geometry.vertices[vertex]) <= resolution * resolution));
}

function compactCandidate(report) {
    const {candidateId, eligible, hardConstraintsSatisfied, strategy, cubeCount, intent, actualOffset, offsetNormal,
        gapCoverage, visibleGapArea, visibleOverlapArea, maxExternalProtrusion, sourceResizes, accessoryResizes,
        unresolvedIssues, blockers, warnings, uvMode, anchorMisses, connected, preview} = report;
    return {candidateId, eligible, hardConstraintsSatisfied, strategy, cubeCount, intent, actualOffset, offsetNormal,
        gapCoverage, visibleGapArea, visibleOverlapArea, maxExternalProtrusion, sourceResizes, accessoryResizes,
        maxNeighborPenetration: report.evidence.maxNeighborPenetration, unresolvedIssues, blockers, warnings,
        uvMode, anchorMisses, connected, ...(preview && {column: preview.column})};
}

function inspectCandidate(args) {
    const entry = lookupCandidate(args.candidateId);
    const state = freshCandidate(entry, args);
    const data = {...state, candidate: entry.report, warnings: entry.fitWarnings, applied: false};
    if (args.visualize === false) return data;
    const {cubes, options, framingEntries} = entry.comparison;
    const preview = renderProposals([entry], cubes, options, framingEntries);
    return imageResponse({...data, views: preview.views, framing: preview.framing}, preview.images);
}

function fitGap(request) {
    const limits = fittingLimits(request);
    const state = checkProject({...request, modes: ['edit']});
    const sourceCubes = resolveCubes(request.sources, {includeChildren: true});
    if (sourceCubes.length < 2 || sourceCubes.length > 32) throw modelError('INVALID_SOURCES', '请选择 2 至 32 个不同的来源方块。');
    if (request.mode === 'double' && limits.maxCubeCount < 2) throw modelError('INCOMPATIBLE_CONSTRAINTS', '双块模式至少允许创建两个方块。');
    if (request.trimAmounts && (!limits.allowSourceResize || sourceCubes.length !== 2 || request.trimAmounts.some(amount => amount > limits.maxTrim) ||
        (!limits.allowAsymmetricTrim && request.trimAmounts[0] !== request.trimAmounts[1]))) {
        throw modelError('INCOMPATIBLE_CONSTRAINTS', '指定缩短量需要两个来源、开启来源缩短，并遵守单侧缩短量及对称限制。');
    }
    if (request.candidateRotation?.some(angle => angle !== 0) && !Format.rotate_cubes) {
        throw modelError('INCOMPATIBLE_CONSTRAINTS', '当前模型格式不允许旋转补块。');
    }
    if (request.customView?.direction.every(value => value === 0)) throw modelError('INVALID_PREVIEW', '相机方向不能为零向量。');
    const anchors = new Map();
    for (const anchor of request.anchors ?? []) {
        const cube = resolveCube(anchor.cube);
        if (!sourceCubes.includes(cube)) throw modelError('INVALID_ANCHOR', '锚点必须属于指定来源。');
        if (anchors.has(cube.uuid)) throw modelError('INVALID_ANCHOR', '每个来源只能指定一个接缝锚点。');
        anchors.set(cube.uuid, {...anchor, cube: cube.uuid});
    }
    const sources = sourceCubes.map(geometry);
    for (const box of sources) if (anchors.has(box.id)) anchorIndices(box, anchors.get(box.id));
    const referenceMap = new Map();
    for (const reference of request.referenceFaces ?? []) {
        const cube = resolveCube(reference.cube);
        const box = sources.find(item => item.cube === cube);
        if (!box || referenceMap.has(box.id) || !faceAvailable(box, box.faces.find(face => face.id === reference.face))) {
            throw modelError('INVALID_REFERENCE_FACE', '每个参考面必须为指定来源的可用外表面，同一来源只接受一个参考面。');
        }
        referenceMap.set(box.id, reference.face);
    }
    let authorSeed;
    const fitWarnings = [];
    if (request.authorTechniqueId || request.authorTechniqueCategory || limits.scoringMode === 'author_style') {
        try {
            authorSeed = authorGapTechnique({id: request.authorTechniqueId, category: request.authorTechniqueCategory});
        } catch (error) {
            fitWarnings.push(`作者示范不可用。${error.message}`);
        }
        if (!authorSeed && !fitWarnings.length) fitWarnings.push('未找到含可迁移镶嵌参数的已获作者认可示范。');
    }
    const args = {...request, ...limits, limits, referenceMap, authorSeed, opacityCache: new Map()};
    const projectBoxes = Cube.all.filter(cube => isVisible(cube) && !sourceCubes.includes(cube)).map(geometry);
    const pinned = pinnedCorners(sources, [...sources, ...projectBoxes]);
    const seam = findSeam(sources, anchors, pinned, args);
    if (!seam) return {ok: true, ...state, applied: false, status: 'no_seam_evidence', candidates: [], candidateCount: 0,
        constraints: limits, reason: '在指定范围内找不到带有外露空隙证据的端面或自由端。',
        preservedLowerCorners: [...pinned.values()].map(item => item.match)};
    const parent = workParent(seam.boxes.map(box => box.cube), args);
    if (isGroup(parent) && parent.locked) throw modelError('TARGET_LOCKED', '补块父骨骼已锁定。');
    const mainIds = new Set(seam.boxes.map(box => pinned.get(box.id)?.match.main).filter(Boolean));
    const pairIds = new Set(seam.boxes.map(box => box.id));
    const available = [...sources, ...projectBoxes].filter(box => !pairIds.has(box.id));
    const seamBounds = new THREE.Box3().setFromPoints(seam.panels.flatMap(panel => [...panel.outer, ...panel.inner]));
    const sceneRadius = limits.maxGap + (limits.offsetRange?.[1] ?? 0);
    const scene = available.filter(box => boundsDistance(seamBounds, box.bounds) <= sceneRadius);
    const {proposals: measured, examinedCount, strategies, validatedCount} = search(seam, anchors, pinned, parent, scene, args);
    const limit = args.candidateCount ?? 3;
    const feasible = distinctProposals(measured.filter(proposal => !proposal.blocker.length), limit + 12, true);
    const fallbacks = distinctProposals(measured.filter(proposal => proposal.blocker.length)
        .sort((a, b) => constraintLoss(a, limits) - constraintLoss(b, limits)), limit + 3);
    const results = [];
    const renderEntries = [];
    const rejected = [];
    const groupSpec = plannedGroup(args, parent);
    const append = proposal => {
        const style = prepareAppearance(proposal, args, groupSpec ?? parent);
        const blockers = [...proposal.blocker, ...(style.blocking ? [style.blocking] : [])];
        const uuid = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const entry = {id: `gap_${uuid}`, appearance: {descriptors: style.descriptors, mode: style.mode, uvOptions: style.uvOptions},
            proposal, parent, groupSpec, state, project: globalThis.Project, surfaceMode: limits.surfaceMode, intent: args.intent,
            authorTechnique: authorSeed && {id: authorSeed.id, revision: authorSeed.revision, category: authorSeed.category},
            bounds: captureBounds(proposal), sourceCubes: [...new Set([...sourceCubes, ...proposal.trims.map(trim => trim.cube)])]};
        const report = candidateReport({...entry, appearance: style}, blockers);
        if (blockers.length) {
            rejected.push({report, entry});
            return;
        }
        stage(entry);
        renderEntries.push({report, entry});
        results.push(report);
    };
    for (const proposal of feasible) {
        if (limits.surfaceMode === 'visible_envelope' && renderEntries.some(({entry}) => similarPreview(entry.proposal, proposal))) continue;
        append(proposal);
        if (results.length >= limit) break;
    }
    if (results.length < limit) {
        for (const proposal of fallbacks) {
            if (limits.surfaceMode === 'visible_envelope' && rejected.some(({entry}) => similarPreview(entry.proposal, proposal))) continue;
            append(proposal);
            if (rejected.length >= limit) break;
        }
    }
    const alternatives = rejected.slice(0, limit - results.length);
    renderEntries.push(...alternatives);
    if (new Set(seam.boxes.map(box => box.cube.parent)).size > 1) fitWarnings.push('来源方块属于不同父级，候选按静态编辑姿态计算。');
    const output = {ok: true, ...state, applied: false, status: results.length ? 'candidates_ready' : 'constraints_unsatisfied',
        constraints: limits, selectedSeam: publicSeam(seam, pinned, anchors), candidateCount: results.length, examinedCount, validatedCount,
        candidateStrategies: strategies,
        candidates: results, rejectedCandidates: alternatives.map(({report}) => report),
        ...(results.length ? {} : {closestCandidate: rejected[0]?.report ?? null,
            reason: rejected.length ? '已找到接缝，但测得的候选超出约束。' : args.trimAmounts ? '指定缩短量无法保留锚点或形成可求解的接缝。' :
                '未能在当前父级或格式中生成满足基本尺寸的补块。'}),
    };
    const previews = [];
    if (renderEntries.length) {
        const previewCubes = [...new Set([...seam.boxes.map(box => box.cube), ...available.filter(box => mainIds.has(box.id)).map(box => box.cube),
            ...renderEntries.flatMap(({entry}) => entry.proposal.trims.map(trim => trim.cube))])];
        const {views, width, height, customView} = args;
        const comparison = {cubes: previewCubes, options: {views, width, height, customView},
            framingEntries: renderEntries.map(({entry}) => ({appearance: entry.appearance, parent: entry.parent, proposal: {trims: entry.proposal.trims}}))};
        for (const [i, {entry, report}] of renderEntries.entries()) {
            entry.column = i + 1;
            if (report.eligible) Object.assign(entry, {comparison, report: structuredClone(report), fitWarnings});
        }
        if (args.visualize ?? args.responseMode !== 'compact') try {
            const preview = renderProposals(renderEntries.map(({entry}) => entry), previewCubes, args);
            previews.push(...preview.images);
            output.preview = {imageIndexes: {normal: 1, diagnostic: 2}, framing: preview.framing, views: preview.views,
                width: previews[0].width, height: previews[0].height, compare: true};
            for (const [i, {report}] of renderEntries.entries()) report.preview = {...output.preview, imageIndex: 1, column: i + 1};
        } catch (error) {
            fitWarnings.push(`预览图不可用（${error.code ?? 'RENDER_FAILED'}）。${error.message}`);
        }
    }
    if (fitWarnings.length) output.warnings = fitWarnings;
    if (args.responseMode === 'compact') {
        output.candidates = results.map(compactCandidate);
        output.rejectedCandidates = output.rejectedCandidates.map(compactCandidate);
        if (output.closestCandidate) output.closestCandidate = compactCandidate(output.closestCandidate);
        delete output.candidateStrategies;
    }
    if (args.previewOnly === false && results.length) {
        Object.assign(output, commitCandidate({candidateId: results[0].candidateId, projectId: state.projectId, expectedRevision: state.revision}));
    }
    return imageResponse(output, previews);
}

export function gapTools(z) {
    const project = projectParameters(z);
    const candidate = z.object({...project, candidateId: z.string().min(1)});
    const weights = Object.fromEntries(Object.keys(WEIGHTS).map(key => [key, z.number().nonnegative().max(100).optional()]));
    return [{
        name: 'fit_gap_cube',
        description: '在虚拟场景试算保持可见外表面和固定下角的镶嵌补块，返回同机位视角表与约束证据。默认仅预览。',
        parameters: z.object({...project, responseMode: z.enum(['standard', 'compact']).optional(), sources: z.array(z.string()).min(2).max(32).optional(),
            anchors: z.array(z.object({cube: z.string(), type: z.enum(['vertex', 'edge', 'face']), id: z.string()})).max(2).optional(),
            mode: z.enum(['auto', 'single', 'double', 'lining', 'decorative']).optional(),
            intent: z.enum(['raised_pleat', 'inset_join']).optional(),
            offsetRange: z.tuple([z.number().nonnegative().max(8), z.number().nonnegative().max(8)]).optional(),
            surfaceMode: z.enum(['visible_envelope', 'geometric_envelope']).optional(),
            scoringMode: z.enum(['strict_geometry', 'ysm_artistic', 'author_style']).optional(),
            referenceFaces: z.array(z.object({cube: z.string(), face: z.enum(FACES)})).max(2).optional(),
            preserveOuterSurface: z.boolean().optional(), preserveOuterContour: z.boolean().optional(),
            preferInset: z.boolean().optional(), targetInset: z.number().nonnegative().max(8).optional(),
            allowInternalOverlap: z.boolean().optional(), allowVisibleOverlap: z.boolean().optional(),
            maxNeighborPenetration: z.number().nonnegative().max(32).optional(),
            allowSourceResize: z.boolean().optional(), maxTrim: z.number().positive().max(8).optional(),
            resizeMode: z.literal('free_end_only').optional(), preserveAnchors: z.literal(true).optional(),
            allowSourceRotation: z.literal(false).optional(), allowSourceTranslation: z.literal(false).optional(),
            allowAsymmetricTrim: z.boolean().optional(), syncTrims: z.boolean().optional(),
            trimAmounts: z.tuple([z.number().nonnegative().max(8), z.number().nonnegative().max(8)]).optional(),
            candidateRotation: z.tuple([z.number().min(-360).max(360), z.number().min(-360).max(360), z.number().min(-360).max(360)]).optional(),
            authorTechniqueId: z.string().min(1).optional(), authorTechniqueCategory: z.string().min(1).optional(),
            maxCubeCount: z.number().int().min(1).max(3).optional(), maxGap: z.number().positive().max(32).optional(),
            maxProtrusion: z.number().nonnegative().max(8).optional(), maxExternalProtrusion: z.number().nonnegative().max(8).optional(),
            minGapCoverage: z.number().positive().max(1).optional(),
            preferredThickness: z.union([z.literal('inherit'), z.number().positive().max(32)]).optional(),
            uvMode: z.enum(['inherit_density', 'share', 'independent', 'none']).optional(),
            uvPadding: z.number().int().min(0).max(32).optional(), copyPixels: z.boolean().optional(),
            candidateCount: z.number().int().min(1).max(5).optional(), previewOnly: z.boolean().optional(),
            visualize: z.boolean().optional(), weights: z.object(weights).optional(),
            parent: z.string().optional(), newGroup: z.string().trim().min(1).max(80).optional(),
            name: z.string().trim().min(1).max(80).optional(), color: z.number().int().min(0).max(7).optional(),
            inflate: z.number().min(-0.25).max(0.25).optional(),
            views: z.array(z.enum(Object.keys(VIEW_DIRECTIONS))).min(1).max(6).optional(),
            customView: z.object({direction: z.tuple([z.number(), z.number(), z.number()])}).optional(),
            width: z.number().int().min(96).max(768).optional(), height: z.number().int().min(96).max(768).optional(),
        }),
        execute: fitGap,
    }, {
        name: 'inspect_gap_candidate', description: '按已暂存的候选 ID 展开原方案和对照图，不重新求解；visualize:false 只取完整报告。',
        parameters: candidate.extend({visualize: z.boolean().optional()}), execute: inspectCandidate,
    }, {
        name: 'apply_gap_candidate', description: '校验预览的工程修订号和几何签名，在单个 Undo 事务中应用补块候选。',
        parameters: candidate, execute: commitCandidate,
    }, {
        name: 'discard_gap_candidate', description: '从当前工程清除指定补块候选。', parameters: candidate, execute: discardCandidate,
    }];
}
