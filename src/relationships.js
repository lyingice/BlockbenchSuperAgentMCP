import {geometryFor, modelError, resolveCubes, resolveNode} from './geometry.js';
import {attributeIssuesToPreview, renderComponent} from './preview.js';
import {projectState} from './transaction.js';

const INSPECTION_ISSUES = new WeakMap();
const MAX_STORED_ISSUES = 300;

const EPS = 1e-7;
const DEG = 180 / Math.PI;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const mix = (a, b, t) => a.clone().lerp(b, t);
const angleDegrees = dot => Math.acos(clamp(dot, -1, 1)) * DEG;
const asArray = vector => vector.toArray().map(v => +v.toFixed(7));
const indices = feature => feature.vertices;
const xyz = ['x', 'y', 'z'];
const faceVertices = (box, face) => indices(face).map(index => box.vertices[index]);
const boxScale = box => box.dimensions.length();

export function boundsDistance(a, b) {
    return Math.hypot(...xyz.map(axis => Math.max(0, a.min[axis] - b.max[axis], b.min[axis] - a.max[axis])));
}

function project(vertices, axis, origin) {
    const offset = origin.dot(axis);
    let min = Infinity;
    let max = -Infinity;
    for (const vertex of vertices) {
        const value = vertex.dot(axis) - offset;
        min = Math.min(min, value);
        max = Math.max(max, value);
    }
    return [min, max];
}

export function pointBoxDepth(box, point) {
    let depth = Infinity;
    for (const face of box.faces) {
        if (face.normal.lengthSq() <= EPS * EPS) continue;
        depth = Math.min(depth, face.normal.dot(face.center.clone().sub(point)));
    }
    return depth === Infinity ? -Infinity : depth;
}

function dimensionRank(box, epsilon) {
    return [1, 2, 4].filter(bit => box.vertices[0].distanceTo(box.vertices[bit]) > epsilon).length;
}

export function separatingAxes(a, b, epsilon = EPS) {
    // 三组轴来自真实面法线和边方向。退化薄片仍保留其局部轴。
    const directions = [...a.faces.map(face => face.normal), ...b.faces.map(face => face.normal)];
    for (const da of a.axes) {
        for (const db of b.axes) directions.push(da.clone().cross(db));
    }
    directions.push(...a.axes, ...b.axes);
    const axes = [];
    let maxSeparation = -Infinity;
    let limitingAxis;
    for (const direction of directions) {
        if (direction.lengthSq() < EPS * EPS) continue;
        const axis = direction.clone().normalize();
        if (axes.some(previous => previous.clone().cross(axis).lengthSq() <= EPS * EPS)) continue;
        axes.push(axis);
        const [aMin, aMax] = project(a.vertices, axis, a.center);
        const [bMin, bMax] = project(b.vertices, axis, a.center);
        const positive = bMin - aMax;
        const negative = aMin - bMax;
        const separation = Math.max(positive, negative);
        if (separation > maxSeparation) {
            maxSeparation = separation;
            limitingAxis = axis.clone().multiplyScalar(positive >= negative ? 1 : -1);
        }
    }
    const separated = maxSeparation > epsilon;
    const ranks = [dimensionRank(a, epsilon), dimensionRank(b, epsilon)];
    const hasVolume = !separated && ranks.every(rank => rank === 3) && maxSeparation < -epsilon;
    const aInsideB = !separated && a.vertices.every(point => pointBoxDepth(b, point) >= -epsilon);
    const bInsideA = !separated && b.vertices.every(point => pointBoxDepth(a, point) >= -epsilon);
    return {
        intersects: !separated,
        hasVolume,
        aInsideB,
        bInsideA,
        ranks,
        axis: limitingAxis,
        separation: Math.max(0, maxSeparation),
        signedSeparation: maxSeparation,
        penetrationDepth: hasVolume ? -maxSeparation : 0,
    };
}

export function closestSegments(a0, a1, b0, b1) {
    const u = a1.clone().sub(a0);
    const v = b1.clone().sub(b0);
    const w = a0.clone().sub(b0);
    const uu = u.lengthSq();
    const vv = v.lengthSq();
    const uv = u.dot(v);
    const uw = u.dot(w);
    const vw = v.dot(w);
    const determinant = uu * vv - uv * uv;
    let s = 0;
    let t = 0;
    if (uu > EPS * EPS && vv > EPS * EPS) {
        if (determinant > EPS * EPS * uu * vv) s = clamp((uv * vw - vv * uw) / determinant);
        t = (uv * s + vw) / vv;
        if (t < 0 || t > 1) {
            t = clamp(t);
            s = clamp((uv * t - uw) / uu);
        }
    } else if (uu > EPS * EPS) {
        s = clamp(-uw / uu);
    } else if (vv > EPS * EPS) {
        t = clamp(vw / vv);
    }
    const pointA = mix(a0, a1, s);
    const pointB = mix(b0, b1, t);
    return {pointA, pointB, distance: pointA.distanceTo(pointB), s, t};
}

function polygonEdges(polygon) {
    return polygon.map((point, i) => [point, polygon[(i + 1) % polygon.length]]);
}

function polygonContains(polygon, point, normal, epsilon = EPS) {
    let positive = false;
    let negative = false;
    let area = 0;
    for (const [start, end] of polygonEdges(polygon)) {
        const edge = end.clone().sub(start);
        const cross = edge.clone().cross(point.clone().sub(start)).dot(normal);
        area += start.clone().sub(polygon[0]).cross(end.clone().sub(polygon[0])).dot(normal);
        const limit = epsilon * edge.length();
        positive ||= cross > limit;
        negative ||= cross < -limit;
        if (positive && negative) return false;
    }
    return Math.abs(area) > EPS * EPS;
}

function segmentPlane(start, end, face) {
    const d0 = face.normal.dot(start.clone().sub(face.center));
    const d1 = face.normal.dot(end.clone().sub(face.center));
    if (Math.abs(d0 - d1) <= EPS || d0 * d1 > 0) return null;
    return mix(start, end, d0 / (d0 - d1));
}

function closestFaces(polygonA, polygonB, faceA, faceB) {
    const edgesA = polygonEdges(polygonA);
    const edgesB = polygonEdges(polygonB);
    let closest = {distance: Infinity};
    const update = (pointA, pointB) => {
        const distance = pointA.distanceTo(pointB);
        if (distance < closest.distance) closest = {pointA, pointB, distance};
    };
    for (const [polygon, edges, other, face, reverse] of [
        [polygonA, edgesA, polygonB, faceB, false],
        [polygonB, edgesB, polygonA, faceA, true],
    ]) {
        for (const edge of edges) {
            const hit = segmentPlane(...edge, face);
            if (hit && polygonContains(other, hit, face.normal)) return {pointA: hit, pointB: hit, distance: 0};
        }
        for (const point of polygon) {
            const distance = face.normal.dot(point.clone().sub(face.center));
            if (Math.abs(distance) >= closest.distance) continue;
            const projection = point.clone().addScaledVector(face.normal, -distance);
            if (polygonContains(other, projection, face.normal)) {
                if (reverse) update(projection, point);
                else update(point, projection);
            }
        }
    }
    for (const edgeA of edgesA) {
        for (const edgeB of edgesB) {
            const {pointA, pointB} = closestSegments(...edgeA, ...edgeB);
            update(pointA, pointB);
        }
    }
    return closest;
}

function surfaceContacts(a, b, all) {
    let closest;
    let closestFacesPair;
    let closestFootprint;
    const pairs = all ? [] : undefined;
    const footprint = (result, faceA, faceB) => result.angle >= 179.999
        ? projectedContact(a, b, faceA, faceB, result.distance + EPS) : null;
    for (const faceA of a.faces) {
        const polygonA = faceVertices(a, faceA);
        for (const faceB of b.faces) {
            const result = {
                a: faceA.id,
                b: faceB.id,
                angle: angleDegrees(faceA.normal.dot(faceB.normal)),
                ...closestFaces(polygonA, faceVertices(b, faceB), faceA, faceB),
            };
            pairs?.push(result);
            let take = !closest || result.distance < closest.distance - EPS;
            let region;
            // 等距时优先相对且有重叠投影的面，再按法线夹角选取。
            if (!take && Math.abs(result.distance - closest.distance) <= EPS) {
                closestFootprint ??= footprint(closest, ...closestFacesPair);
                region = footprint(result, faceA, faceB);
                const difference = (region?.area ?? 0) - (closestFootprint?.area ?? 0);
                take = difference > EPS * EPS || Math.abs(difference) <= EPS * EPS && result.angle > closest.angle;
            }
            if (take) {
                closest = result;
                closestFacesPair = [faceA, faceB];
                closestFootprint = region;
            }
        }
    }
    if (closest) {
        closestFootprint ??= footprint(closest, ...closestFacesPair);
        if (closestFootprint && Math.abs(Math.abs(closestFootprint.offset) - closest.distance) <= EPS) {
            closest = {...closest, pointA: closestFootprint.point, pointB: closestFootprint.pointB, projectedArea: closestFootprint.area};
        }
    }
    return {closest, pairs};
}

function nearestVertices(a, b) {
    let closest = {distance: Infinity};
    for (const [indexA, pointA] of a.vertices.entries()) {
        for (const [indexB, pointB] of b.vertices.entries()) {
            const distance = pointA.distanceTo(pointB);
            if (distance < closest.distance) closest = {a: `v${indexA}`, b: `v${indexB}`, pointA, pointB, distance};
        }
    }
    return closest;
}

function nearestEdges(a, b) {
    let closest = {distance: Infinity};
    for (const edgeA of a.edges) {
        const [a0, a1] = indices(edgeA).map(index => a.vertices[index]);
        const u = a1.clone().sub(a0);
        for (const edgeB of b.edges) {
            const [b0, b1] = indices(edgeB).map(index => b.vertices[index]);
            const result = closestSegments(a0, a1, b0, b1);
            if (result.distance >= closest.distance) continue;
            const v = b1.clone().sub(b0);
            closest = {
                a: edgeA.id,
                b: edgeB.id,
                ...result,
                angle: u.lengthSq() > EPS * EPS && v.lengthSq() > EPS * EPS
                    ? angleDegrees(Math.abs(u.clone().normalize().dot(v.normalize()))) : null,
            };
        }
    }
    return closest;
}

const cross2 = (a, b, point) => (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);

function polygonArea(polygon) {
    let twiceArea = 0;
    for (let i = 1; i < polygon.length - 1; i++) twiceArea += cross2(polygon[0], polygon[i], polygon[i + 1]);
    return twiceArea / 2;
}

function clipPolygon(subject, clip) {
    const orientation = Math.sign(polygonArea(clip));
    if (!orientation) return [];
    let polygon = subject;
    for (let i = 0; i < clip.length; i++) {
        const a = clip[i];
        const b = clip[(i + 1) % clip.length];
        const next = [];
        for (let j = 0; j < polygon.length; j++) {
            const start = polygon[j];
            const end = polygon[(j + 1) % polygon.length];
            const begin = orientation * cross2(a, b, start);
            const finish = orientation * cross2(a, b, end);
            if ((begin >= 0) !== (finish >= 0)) {
                const t = begin / (begin - finish);
                next.push([start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t]);
            }
            if (finish >= 0) next.push(end);
        }
        polygon = next;
    }
    return polygon;
}

function projectedContact(a, b, faceA, faceB, maxOffset) {
    const polygonA = faceVertices(a, faceA);
    const polygonB = faceVertices(b, faceB);
    const line = polygonEdges(polygonA).find(([p, q]) => p.distanceToSquared(q) > EPS * EPS);
    if (!line) return null;
    const u = line[1].clone().sub(line[0]).normalize();
    const v = faceA.normal.clone().cross(u).normalize();
    const origin = faceA.center;
    const to2D = point => {
        const offset = point.clone().sub(origin);
        return [offset.dot(u), offset.dot(v)];
    };
    const coordsA = polygonA.map(to2D);
    const coordsB = polygonB.map(to2D);
    const minimumArea = Math.min(Math.abs(polygonArea(coordsA)), Math.abs(polygonArea(coordsB)));
    if (minimumArea <= EPS * EPS) return null;
    // 把投影限于离 A 平面指定距离之内的 B 面区域，避免把斜过来的整片面当作共面。
    const normalDot = faceB.normal.dot(faceA.normal);
    if (Math.abs(normalDot) <= EPS) return null;
    const signedOffset = point => faceB.normal.dot(faceB.center.clone().sub(point)) / normalDot;
    const toWorld = ([x, y]) => origin.clone().addScaledVector(u, x).addScaledVector(v, y);
    let clipped = clipPolygon(coordsB, coordsA);
    for (const sign of [-1, 1]) {
        const next = [];
        for (let i = 0; i < clipped.length; i++) {
            const start = clipped[i];
            const end = clipped[(i + 1) % clipped.length];
            const ds = maxOffset - sign * signedOffset(toWorld(start));
            const de = maxOffset - sign * signedOffset(toWorld(end));
            if ((ds >= 0) !== (de >= 0)) {
                const t = ds / (ds - de);
                next.push([start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t]);
            }
            if (de >= 0) next.push(end);
        }
        clipped = next;
    }
    const area = Math.abs(polygonArea(clipped));
    if (area <= EPS * EPS) return null;
    const footprint = clipped.map(toWorld);
    const point = footprint.reduce((sum, corner) => sum.add(corner), origin.clone().set(0, 0, 0)).divideScalar(footprint.length);
    const offsets = footprint.map(signedOffset);
    const offset = signedOffset(point);
    return {
        a: faceA.id,
        b: faceB.id,
        area,
        overlapRatio: clamp(area / minimumArea),
        offset,
        minOffset: Math.min(...offsets),
        maxOffset: Math.max(...offsets),
        point,
        pointB: point.clone().addScaledVector(faceA.normal, offset),
        footprint,
        angle: angleDegrees(normalDot),
    };
}

export function coplanarContacts(a, b, tolerance = 0.01, angularTolerance = 1) {
    const contacts = [];
    const cosine = Math.cos(angularTolerance / DEG);
    for (const faceA of a.faces) {
        for (const faceB of b.faces) {
            if (Math.abs(faceA.normal.dot(faceB.normal)) < cosine) continue;
            const contact = projectedContact(a, b, faceA, faceB, tolerance);
            if (!contact) continue;
            contacts.push({
                ...contact,
                kind: Math.max(Math.abs(contact.minOffset), Math.abs(contact.maxOffset)) <= EPS &&
                    Math.min(contact.angle, 180 - contact.angle) <= 1e-4 ? 'coplanar' : 'near_coplanar',
                orientation: contact.angle > 90 ? 'opposite' : 'same',
            });
        }
    }
    return contacts.sort((first, second) => second.area - first.area);
}

export function uninflatedWorldVertices(box) {
    if (!box.originalVertices) return box.vertices;
    const center = mix(box.originalVertices[0], box.originalVertices[7], 0.5);
    const origin = center.clone().sub(mix(box.localVertices[0], box.localVertices[7], 0.5));
    const stretch = box.cube?.stretch ? new THREE.Vector3().fromArray(box.cube.stretch) : null;
    return box.originalVertices.map(vertex => {
        const local = vertex.clone();
        if (stretch) local.sub(center).multiply(stretch).add(center);
        return local.sub(origin).applyMatrix4(box.matrix);
    });
}

export function lowerPivotCorner(box, tolerance = 0.002) {
    const local = box.originalVertices ?? box.localVertices;
    const lowerBit = local[2].y < local[0].y ? 2 : 0;
    const lower = [lowerBit, lowerBit + 1, lowerBit + 4, lowerBit + 5];
    const vertices = uninflatedWorldVertices(box);
    const index = lower.reduce((best, current) => box.worldPivot.distanceToSquared(vertices[current]) <
        box.worldPivot.distanceToSquared(vertices[best]) ? current : best);
    const point = vertices[index];
    const distance = box.worldPivot.distanceTo(point);
    return distance <= tolerance ? {index, point, distance} : null;
}

export function sharedLowerCorners(a, b, tolerance = 0.002) {
    const matches = [];
    for (const [fold, main] of [[a, b], [b, a]]) {
        const pivot = lowerPivotCorner(fold, tolerance);
        if (!pivot) continue;
        const local = main.originalVertices ?? main.localVertices;
        const lowerBit = local[2].y < local[0].y ? 2 : 0;
        const vertices = uninflatedWorldVertices(main);
        for (const index of [lowerBit, lowerBit + 1, lowerBit + 4, lowerBit + 5]) {
            const error = pivot.point.distanceTo(vertices[index]);
            if (error <= tolerance) matches.push({
                fold: fold.id, main: main.id, foldVertexId: `v${pivot.index}`, mainVertexId: `v${index}`,
                distance: error, pivotDistance: pivot.distance, position: asArray(pivot.point),
            });
        }
    }
    return matches;
}

function opposingFootprints(a, b, maxGap) {
    const contacts = [];
    for (const faceA of a.faces) {
        for (const faceB of b.faces) {
            if (faceA.normal.dot(faceB.normal) > -0.8) continue;
            const contact = projectedContact(a, b, faceA, faceB, maxGap);
            if (!contact || contact.offset <= EPS || contact.overlapRatio < 0.03) continue;
            if (faceB.normal.dot(contact.point.clone().sub(contact.pointB)) <= EPS) continue;
            contacts.push(contact);
        }
    }
    return contacts.sort((first, second) => second.area - first.area);
}

function serialContact(contact) {
    if (!contact) return undefined;
    const {point, pointA, pointB, footprint, ...rest} = contact;
    return {
        ...rest,
        ...(point && {point: asArray(point)}),
        ...(pointA && {pointA: asArray(pointA)}),
        ...(pointB && {pointB: asArray(pointB)}),
        ...(footprint && {footprint: footprint.map(asArray)}),
    };
}

export function inspectBoxPair(a, b, options = {}) {
    const {tolerance = EPS, coplanarTolerance = 0.01, maxGap = 0.5} = options;
    const sat = separatingAxes(a, b, tolerance);
    let relationship = 'separated';
    if (sat.intersects) {
        if (sat.aInsideB && sat.bInsideA) relationship = 'coincident';
        else if (sat.aInsideB || sat.bInsideA) relationship = 'contained';
        else if (sat.hasVolume) relationship = 'partial_overlap';
        else if (Math.min(...sat.ranks) < 3 && sat.signedSeparation < -tolerance) relationship = 'surface_intersection';
        else relationship = 'touching';
    }
    const faceContacts = surfaceContacts(a, b, options.includeFaceDistances !== false);
    const surfaceDistance = faceContacts.closest?.distance ?? null;
    const distance = sat.intersects ? 0 : surfaceDistance;
    const coplanar = options.includeCoplanar === false ? [] : coplanarContacts(a, b, coplanarTolerance);
    const gaps = !sat.intersects && distance <= maxGap ? opposingFootprints(a, b, maxGap) : [];
    const freeGap = maxGap > 0 && !gaps[0] ? probedGap(a, b, maxGap) : null;
    return {
        cubeIds: [a.id, b.id],
        relationship,
        distance,
        surfaceDistance,
        nearestVertexPair: options.includeNearestVertices === false ? undefined : serialContact(nearestVertices(a, b)),
        nearestEdgePair: options.includeNearestEdges === false ? undefined : serialContact(nearestEdges(a, b)),
        nearestFacePair: serialContact(faceContacts.closest),
        faceDistances: faceContacts.pairs?.map(serialContact),
        intersection: options.includeIntersection === false ? undefined : {
            ...sat,
            axis: sat.axis ? asArray(sat.axis) : null,
        },
        coplanarRisk: options.includeCoplanar === false ? undefined : coplanar.some(contact => contact.orientation === 'same') ? 'potential' : 'none',
        coplanarContacts: options.includeCoplanar === false ? undefined : coplanar.map(serialContact),
        gap: gaps[0] || freeGap ? {
            suitableForFitting: 'possible',
            confidence: gaps[0] ? clamp(0.45 + gaps[0].overlapRatio / 2) : 0.64,
            method: gaps[0] ? 'opposing_face_footprint' : 'open_free_end_samples',
            evidence: serialContact(gaps[0] ?? freeGap),
        } : {suitableForFitting: 'undetermined'},
        sharedLowerCorners: sharedLowerCorners(a, b),
    };
}

const viewDirections = {
    front: [0, 0, -1], back: [0, 0, 1], left: [-1, 0, 0], right: [1, 0, 0],
    top: [0, 1, 0], bottom: [0, -1, 0], iso_front_left: [-1, 1, -1], iso_front_right: [1, 1, -1],
    iso_bottom_left: [-1, -1, -1],
};

function inspectionViews(names = ['front', 'left', 'top', 'iso_front_left', 'iso_bottom_left']) {
    const views = names.map(name => ({name, direction: new THREE.Vector3(...viewDirections[name]).normalize()}));
    const camera = globalThis.Preview?.selected?.camera;
    if (camera?.getWorldDirection) {
        views.push({name: 'current', direction: camera.getWorldDirection(new THREE.Vector3()).negate(),
            position: camera.isPerspectiveCamera ? camera.getWorldPosition(new THREE.Vector3()) : null});
    }
    return views;
}

export function faceOpacity(box, face, cache) {
    if (face.enabled === false) return 'hidden';
    const nativeFace = box.cube?.faces?.[face.id];
    if (!nativeFace) return 'opaque';
    if (nativeFace.enabled === false || nativeFace.texture === null) return 'hidden';
    if (cache.has(nativeFace)) return cache.get(nativeFace);
    let opacity = 'opaque';
    // 像素完全透明时忽略该面。混合透明度和不可读纹理保留为不确定遮挡。
    try {
        const texture = nativeFace.getTexture?.();
        if (texture) {
            const canvas = texture.canvas;
            const uv = nativeFace.uv;
            opacity = 'unknown';
            if (canvas?.width && canvas.height && uv?.length === 4) {
                const textureOpacity = [texture.getUVWidth?.(), texture.getUVHeight?.()];
                const width = textureOpacity[0] || texture.uv_width || globalThis.Project?.texture_width || canvas.width;
                const height = textureOpacity[1] || texture.uv_height || globalThis.Project?.texture_height || canvas.height;
                const x0 = Math.floor(Math.min(uv[0], uv[2]) * canvas.width / width);
                const x1 = Math.ceil(Math.max(uv[0], uv[2]) * canvas.width / width);
                const y0 = Math.floor(Math.min(uv[1], uv[3]) * canvas.height / height);
                const y1 = Math.ceil(Math.max(uv[1], uv[3]) * canvas.height / height);
                if (x0 >= 0 && y0 >= 0 && x1 <= canvas.width && y1 <= canvas.height &&
                    x1 > x0 && y1 > y0 && (x1 - x0) * (y1 - y0) <= 65536 &&
                    !(texture.frameCount > 1) && !box.cube.box_uv) {
                    const ctx = texture.ctx || canvas.getContext('2d');
                    const readWholeAtlas = canvas.width * canvas.height <= 4_194_304;
                    if (readWholeAtlas && !cache.has(texture)) cache.set(texture, ctx.getImageData(0, 0, canvas.width, canvas.height).data);
                    const rgba = readWholeAtlas ? cache.get(texture) : ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
                    const first = readWholeAtlas ? y0 * canvas.width + x0 : 0;
                    const stride = readWholeAtlas ? canvas.width : x1 - x0;
                    let clear = true;
                    let solid = true;
                    for (let y = 0; y < y1 - y0 && (clear || solid); y++) {
                        for (let x = 0; x < x1 - x0 && (clear || solid); x++) {
                            const alpha = rgba[(first + y * stride + x) * 4 + 3];
                            clear &&= alpha === 0;
                            solid &&= alpha === 255;
                        }
                    }
                    opacity = clear ? 'hidden' : solid ? 'opaque' : 'unknown';
                }
            }
        } else if (nativeFace.texture && nativeFace.texture !== true) opacity = 'unknown';
    } catch {
        opacity = 'unknown';
    }
    cache.set(nativeFace, opacity);
    return opacity;
}

function rayHitsBounds(point, direction, bounds, limit) {
    let near = EPS;
    let far = limit;
    for (const axis of xyz) {
        if (Math.abs(direction[axis]) <= EPS) {
            if (point[axis] < bounds.min[axis] - EPS || point[axis] > bounds.max[axis] + EPS) return false;
            continue;
        }
        const first = (bounds.min[axis] - point[axis]) / direction[axis];
        const second = (bounds.max[axis] - point[axis]) / direction[axis];
        near = Math.max(near, Math.min(first, second));
        far = Math.min(far, Math.max(first, second));
        if (near > far + EPS) return false;
    }
    return true;
}

function viewEvidence(point, scene, views, cache, accepts = () => true, exclude = [], toward = null) {
    const visibleViews = [];
    const uncertainViews = [];
    for (const view of views) {
        const direction = view.position ? view.position.clone().sub(point).normalize() : view.direction;
        const limit = view.position?.distanceTo(point) ?? Infinity;
        if (toward && Math.abs(direction.dot(toward)) > 0.93) continue;
        const witness = accepts(direction);
        if (!witness) continue;
        let blocked = false;
        let uncertain = witness === 'unknown';
        for (const box of scene) {
            if (exclude.includes(box) || box.cube?.visibility === false || !rayHitsBounds(point, direction, box.bounds, limit)) continue;
            for (const face of box.faces) {
                const facing = face.normal.dot(direction);
                if (facing <= EPS) continue;
                const t = face.normal.dot(face.center.clone().sub(point)) / facing;
                if (t <= 1e-5 || t >= limit) continue;
                const opacity = faceOpacity(box, face, cache);
                if (opacity === 'hidden') continue;
                const hit = point.clone().addScaledVector(direction, t);
                if (!polygonContains(faceVertices(box, face), hit, face.normal)) continue;
                uncertain ||= opacity === 'unknown';
                blocked ||= opacity === 'opaque';
                if (blocked) break;
            }
            if (blocked) break;
        }
        if (!blocked) (uncertain ? uncertainViews : visibleViews).push(view.name);
    }
    return {visibleViews, uncertainViews};
}

function visibleEdges(box, scene, views, cache) {
    return box.edges.flatMap(edge => {
        const [p, q] = indices(edge).map(index => box.vertices[index]);
        if (p.distanceToSquared(q) <= EPS * EPS) return [];
        const adjacent = box.faces.filter(face => edge.vertices.every(index => face.vertices.includes(index)));
        const facing = direction => {
            const states = adjacent.filter(face => face.normal.dot(direction) > EPS).map(face => faceOpacity(box, face, cache));
            return states.includes('opaque') ? 'opaque' : states.includes('unknown') ? 'unknown' : false;
        };
        const evidence = [0.2, 0.5, 0.8].map(t => viewEvidence(mix(p, q, t), scene, views, cache, facing));
        const visibleViews = [...new Set(evidence.flatMap(item => item.visibleViews))];
        const uncertainViews = [...new Set(evidence.flatMap(item => item.uncertainViews))].filter(view => !visibleViews.includes(view));
        return visibleViews.length || uncertainViews.length ? [{edgeId: edge.id, visibleViews, uncertainViews}] : [];
    });
}

export function freeEndFace(box, pivot = lowerPivotCorner(box)) {
    if (!pivot) return null;
    const widthAxis = box.dimensions.x >= box.dimensions.z ? 0 : 2;
    const bit = 1 << widthAxis;
    const end = pivot.index ^ bit;
    const face = box.faces.find(item => item.vertices.every(index => (index & bit) === (end & bit)));
    return {face, lower: end, upper: end ^ 2, widthAxis};
}

function probedGap(a, b, maxGap) {
    const endA = freeEndFace(a);
    const endB = freeEndFace(b);
    if (!endA || !endB || endA.face.enabled === false || endB.face.enabled === false) return null;
    const samples = [0.05, 0.2, 0.5, 0.8, 0.95].map(t => {
        const pointA = mix(a.vertices[endA.lower], a.vertices[endA.upper], t);
        const pointB = mix(b.vertices[endB.lower], b.vertices[endB.upper], t);
        const midpoint = mix(pointA, pointB, 0.5);
        return {pointA, pointB, midpoint, distance: pointA.distanceTo(pointB)};
    });
    const witness = samples.find(({pointA, pointB, distance, midpoint}) => distance > EPS && distance <= maxGap &&
        pointBoxDepth(a, midpoint) < -EPS && pointBoxDepth(b, midpoint) < -EPS &&
        Math.max(endA.face.normal.dot(pointB.clone().sub(pointA)), endB.face.normal.dot(pointA.clone().sub(pointB))) >= -EPS);
    if (!witness) return null;
    const {midpoint, ...sample} = witness;
    return {...sample, a: endA.face.id, b: endB.face.id, samples: samples.map(item => item.distance)};
}

function exteriorWitness(a, b, threshold, scene, views, cache) {
    // 边跨过 B 的有限外表面且尖端在视角中可见，才提示可能穿出。
    let best;
    for (const edge of a.edges) {
        for (const face of b.faces) {
            const [first, second] = edge.vertices.map(index => a.vertices[index]);
            const d0 = face.normal.dot(first.clone().sub(face.center));
            const d1 = face.normal.dot(second.clone().sub(face.center));
            const distance = Math.max(d0, d1);
            if (Math.min(d0, d1) >= -threshold || distance <= threshold ||
                (best && distance < best.distance * 0.75)) continue;
            const hit = segmentPlane(first, second, face);
            if (!hit || !polygonContains(faceVertices(b, face), hit, face.normal)) continue;
            const opacity = faceOpacity(b, face, cache);
            if (opacity === 'hidden') continue;
            const point = d0 > d1 ? first : second;
            const index = d0 > d1 ? edge.vertices[0] : edge.vertices[1];
            const nearPoint = mix(hit, point, 0.84);
            const incident = a.faces.filter(source => edge.vertices.every(index => source.vertices.includes(index)));
            const accepts = direction => {
                if (face.normal.dot(direction) <= 0.2) return false;
                const states = incident.filter(item => item.normal.dot(direction) > 0.05).map(item => faceOpacity(a, item, cache));
                if (opacity === 'opaque' && states.includes('opaque')) return 'opaque';
                return states.some(state => state !== 'hidden') ? 'unknown' : false;
            };
            const visibility = viewEvidence(nearPoint, scene, views, cache, accepts);
            const visibleCount = visibility.visibleViews.length + visibility.uncertainViews.length * 0.4;
            if (!visibleCount) continue;
            const ratio = hit.distanceTo(point) / Math.max(first.distanceTo(second), EPS);
            const scale = Math.min(boxScale(a), boxScale(b));
            const adjacentShort = [1, 2, 4].some(bit => {
                const length = a.vertices[index ^ bit].distanceTo(point);
                return length > EPS && length < scale * 0.3;
            });
            const score = visibleCount * (1 + Math.min(distance / Math.max(scale, EPS), 1));
            if (!best || score > best.score) best = {edge: edge.id, face: face.id, vertex: `v${index}`, point, hit,
                distance, edgeFraction: ratio, narrow: adjacentShort, ...visibility, score};
        }
    }
    return best;
}

function* nearbyPairs(boxes, gap) {
    const ordered = [...boxes].sort((a, b) => a.bounds.min.x - b.bounds.min.x);
    let compared = 0;
    for (let i = 0; i < ordered.length; i++) {
        const a = ordered[i];
        for (let j = i + 1; j < ordered.length && ordered[j].bounds.min.x <= a.bounds.max.x + gap; j++) {
            // 即使所有配对都在粗筛中淘汰，也给长扫描留下取消检查点。
            if (++compared % 256 === 0) yield;
            const b = ordered[j];
            if (boundsDistance(a.bounds, b.bounds) <= gap) yield [a, b];
        }
    }
}

function sameUV(a, b) {
    const signature = cube => JSON.stringify([cube.box_uv, cube.uv_offset, cube.mirror_uv,
        Object.entries(cube.faces ?? {}).sort(([x], [y]) => x.localeCompare(y)).map(([id, face]) =>
            [id, face.texture, face.uv, face.rotation])]);
    return a.cube && b.cube ? signature(a.cube) === signature(b.cube) : undefined;
}

function* scanModelGeometry(boxes, kind, options) {
    const {tolerance = EPS, coplanarTolerance = 0.01, maxGap = 0.5, minFeature = 0.02} = options;
    const views = inspectionViews(options.views);
    const scene = options.scene ?? boxes;
    const cache = new Map();
    const issues = [];
    const summary = {checkedCubes: boxes.length, checkedPairs: 0, suspectedProtrusions: 0, coplanarPairs: 0,
        suspectedGaps: 0, overlapWithoutExteriorEvidence: 0};
    const neighbours = new Map(boxes.map(box => [box, {connected: false, closest: null}]));
    const add = (type, confidence, pair, point, visibility, evidence, suggestedFixes = []) => {
        const cubeIds = pair.map(box => box.id);
        const external = type === 'external_protrusion' || type === 'external_intersection';
        const primaryCubeIds = external || type === 'possibly_detached' ? cubeIds.slice(0, 1) : cubeIds;
        const features = pair.map((box, index) => ({cubeId: box.id, cubeName: box.cube?.name ?? null,
            boneName: box.cube?.parent?.name ?? null,
            ...(external ? index === 0 ? {edge: evidence.edge, vertex: evidence.vertex} : {face: evidence.face}
                : {face: index === 0 ? evidence.a ?? null : evidence.b ?? null})}));
        issues.push({type, severity: confidence >= 0.7 ? 'warning' : 'info', confidence: +confidence.toFixed(2),
            cubeIds, worldPosition: asArray(point), affectedViews: visibility?.visibleViews ?? [], uncertainViews: visibility?.uncertainViews ?? [],
            attribution: {method: 'geometry_witness', primaryCubeIds, relatedCubeIds: cubeIds.filter(id => !primaryCubeIds.includes(id)), features},
            evidence, suggestedFixes});
    };
    const searchRadius = kind === 'z_fighting' ? coplanarTolerance : kind === 'gaps' ? maxGap : tolerance;
    for (const pair of nearbyPairs(boxes, searchRadius)) {
        if (!pair) {
            yield;
            continue;
        }
        const [a, b] = pair;
        if (++summary.checkedPairs % 16 === 0) yield;
        const sat = separatingAxes(a, b, tolerance);
        if (kind === 'z_fighting') {
            let count = 0;
            for (const contact of coplanarContacts(a, b, coplanarTolerance)) {
                if (contact.orientation === 'opposite' && sat.ranks.every(rank => rank === 3)) continue;
                const aFace = a.faces.find(face => face.id === contact.a);
                const bFace = b.faces.find(face => face.id === contact.b);
                const opacities = [faceOpacity(a, aFace, cache), faceOpacity(b, bFace, cache)];
                if (opacities.includes('hidden') || contact.overlapRatio < 0.001) continue;
                const direction = vector => aFace.normal.dot(vector) > 0.1 && (contact.orientation === 'opposite' ||
                    bFace.normal.dot(vector) > 0.1) && (opacities.includes('unknown') ? 'unknown' : 'opaque');
                const visibility = viewEvidence(contact.point, scene, views, cache, direction, [a, b]);
                if (!visibility.visibleViews.length && !visibility.uncertainViews.length) continue;
                count++;
                const confidence = visibility.visibleViews.length ? contact.kind === 'coplanar' ? 0.96 : 0.77 : 0.54;
                add('z_fighting', confidence, [a, b], contact.point, visibility, {...serialContact(contact), opacities}, ['adjust_inflate']);
            }
            if (count) summary.coplanarPairs++;
        } else if (kind === 'gaps') {
            if (sat.intersects) neighbours.get(a).connected = neighbours.get(b).connected = true;
            const footprint = sat.intersects ? null : opposingFootprints(a, b, maxGap)[0];
            const free = footprint ? null : probedGap(a, b, maxGap);
            if (!footprint && !free) continue;
            const witness = footprint ?? free;
            const pointA = footprint?.point ?? free.pointA;
            const pointB = witness.pointB;
            const direction = pointB.clone().sub(pointA).normalize();
            const midpoint = mix(pointA, pointB, 0.5);
            if (pointBoxDepth(a, midpoint) > EPS || pointBoxDepth(b, midpoint) > EPS) continue;
            const endStates = [faceOpacity(a, a.faces.find(face => face.id === witness.a), cache),
                faceOpacity(b, b.faces.find(face => face.id === witness.b), cache)];
            if (endStates.includes('hidden')) continue;
            const visibility = viewEvidence(midpoint, scene, views, cache, () => 'opaque', [], direction);
            if (!visibility.visibleViews.length && !visibility.uncertainViews.length) continue;
            const distance = pointA.distanceTo(pointB);
            const confidence = visibility.visibleViews.length && !endStates.includes('unknown')
                ? footprint ? 0.68 + footprint.overlapRatio * 0.17 : 0.57 : 0.44;
            summary.suspectedGaps++;
            const evidence = {method: footprint ? 'opposing_face_footprint' : 'free_end_samples', distance,
                ...serialContact(witness), endStates};
            add('gap', confidence, [a, b], midpoint, visibility, evidence, ['review_intent', 'fit_gap_cube']);
            for (const [box, other] of [[a, b], [b, a]]) {
                const state = neighbours.get(box);
                if (!state.closest || distance < state.closest.distance) state.closest = {other, distance, midpoint, visibility,
                    pointA: box === a ? pointA : pointB, pointB: box === a ? pointB : pointA,
                    a: box === a ? witness.a : witness.b, b: box === a ? witness.b : witness.a};
            }
        } else if (sat.hasVolume || sat.intersects && sat.aInsideB && sat.bInsideA) {
            if (sat.aInsideB && sat.bInsideA) {
                const identicalUV = sameUV(a, b);
                add('duplicate_geometry', identicalUV ? 0.98 : 0.8, [a, b], a.center, null,
                    {matchingVolume: true, identicalUV}, ['review_duplicate']);
                continue;
            }
            if (sat.aInsideB || sat.bInsideA) {
                summary.overlapWithoutExteriorEvidence++;
                continue;
            }
            const witnesses = [[a, b], [b, a]].map(([first, second]) => ({first, second,
                witness: exteriorWitness(first, second, minFeature, scene, views, cache)}));
            const match = witnesses.filter(item => item.witness && (kind !== 'silhouette' ||
                item.witness.narrow && item.witness.edgeFraction < 0.65)).sort((x, y) => y.witness.score - x.witness.score)[0];
            if (!match) {
                summary.overlapWithoutExteriorEvidence++;
                continue;
            }
            summary.suspectedProtrusions++;
            const {first, second, witness} = match;
            const corners = sharedLowerCorners(first, second);
            const confidence = witness.visibleViews.length ? (corners.length ? 0.53 : 0.62) +
                Math.min(witness.visibleViews.length, 3) * 0.06 : 0.42;
            add(kind === 'silhouette' ? 'external_protrusion' : 'external_intersection', confidence, [first, second], witness.point,
                witness, {edge: witness.edge, face: witness.face, vertex: witness.vertex,
                    crossingPosition: asArray(witness.hit), protrusion: witness.distance, edgeFraction: witness.edgeFraction,
                    penetrationDepth: sat.penetrationDepth, sharedLowerCorners: corners}, ['review_intent', 'shorten_source', 'fit_gap_cube']);
        }
    }
    if (kind === 'gaps') {
        for (const [box, state] of neighbours) {
            if (!state.connected && state.closest?.distance >= minFeature && state.closest.other) {
                const {other, distance, midpoint, visibility, ...endpoints} = state.closest;
                add('possibly_detached', 0.52, [box, other], midpoint, visibility,
                    {...serialContact(endpoints), closestSupportedConnection: distance, distance, inspectedRadius: maxGap}, ['review_intent']);
            }
        }
    }
    if (kind === 'silhouette') {
        for (const [index, box] of boxes.entries()) {
            if (index && index % 32 === 0) yield;
            const size = box.dimensions.toArray();
            if (Math.max(...size) > minFeature * 3) continue;
            const visibility = viewEvidence(box.center, scene, views, cache, () => true, [box]);
            add('small_fragment', visibility.visibleViews.length ? 0.49 : 0.59, [box], box.center, visibility,
                {dimensions: size, threshold: minFeature * 3}, ['review_intent']);
        }
    }
    issues.sort((a, b) => b.confidence - a.confidence);
    return {summary: {...summary, issues: issues.length}, issues};
}

export function inspectModelGeometry(boxes, kind, options = {}) {
    const scan = scanModelGeometry(boxes, kind, options);
    let step = scan.next();
    while (!step.done) step = scan.next();
    return step.value;
}

function yieldInspection() {
    if (globalThis.scheduler?.postTask) return globalThis.scheduler.postTask(() => {}, {priority: 'background'});
    // 隔离或最小化窗口中的计时器可能被 Chromium 大幅延后。
    return new Promise(resolve => {
        const {port1, port2} = new MessageChannel();
        port1.onmessage = () => {
            port1.close();
            port2.close();
            resolve();
        };
        port2.postMessage(null);
    });
}

async function runCancellableInspection(scan, signal, project, revision) {
    function checkState() {
        if (signal.aborted) throw modelError('INSPECTION_CANCELLED', '已取消模型检查。');
        if (Project !== project || projectState().revision !== revision) {
            throw modelError('INSPECTION_STALE', '检查期间工程已变化，请重新运行检查。');
        }
    }
    checkState();
    let start = performance.now();
    let step = scan.next();
    while (!step.done) {
        if (performance.now() - start >= 12) {
            await yieldInspection();
            checkState();
            start = performance.now();
        }
        step = scan.next();
    }
    checkState();
    return step.value;
}

function sceneGeometry(cubes, args) {
    const targets = new Set(cubes);
    const candidateCubes = (globalThis.Cube?.all ?? []).filter(cube => cube.visibility !== false && !targets.has(cube));
    return [...cubes, ...candidateCubes].map(cube => geometryFor(cube, args));
}

function diagnosticPreview(data, cubes, args, extra) {
    try {
        const views = args.views || (data.issues ? ['front', 'right', 'iso_front_left', 'iso_bottom_left'] : undefined);
        const preview = renderComponent(cubes, {views, pose: args.pose, objectIds: data.issues ? true : undefined,
            contextMode: data.issues ? 'normal' : undefined}, extra);
        if (data.issues) {
            data.issues = attributeIssuesToPreview(data.issues, preview.previewId);
            data.preview = {previewId: preview.previewId, framing: preview.framing, pixelOrigin: preview.pixelOrigin,
                objectVisibility: preview.objectVisibility};
        }
        return imageResponse(data, [preview]);
    } catch (error) {
        return {...data, previewWarning: {code: error.code ?? 'RENDER_FAILED', message: error.message}};
    }
}

export function imageResponse(data, previews) {
    const images = previews.flatMap(preview => (preview.images?.length ? preview.images : [preview]));
    const content = [{type: 'text', text: JSON.stringify(data)}];
    for (const {image} of images) {
        const match = /^data:(image\/[^;]+);base64,([\s\S]+)$/.exec(image ?? '');
        if (match) content.push({type: 'image', mimeType: match[1], data: match[2]});
    }
    return content.length > 1 ? {content} : data;
}

function relationshipTool(args) {
    const cubes = resolveCubes(args.ids, {includeChildren: args.includeChildren});
    if (cubes.length < 2) throw modelError('INSUFFICIENT_CUBES', '至少需要两个不同方块。');
    const scene = args.includeVisibility ? sceneGeometry(cubes, args) : cubes.map(cube => geometryFor(cube, args));
    const boxes = scene.slice(0, cubes.length);
    const offset = args.offset ?? 0;
    const limit = args.limit ?? 15;
    const totalPairs = boxes.length * (boxes.length - 1) / 2;
    const pairs = [];
    const cache = new Map();
    const views = args.includeVisibility ? inspectionViews(args.views) : [];
    const edgeCache = new Map();
    const edges = box => {
        if (!edgeCache.has(box)) edgeCache.set(box, visibleEdges(box, scene, views, cache));
        return edgeCache.get(box);
    };
    let index = 0;
    for (let i = 0; i < boxes.length && pairs.length < limit; i++) {
        for (let j = i + 1; j < boxes.length && pairs.length < limit; j++) {
            if (index++ < offset) continue;
            const a = boxes[i];
            const b = boxes[j];
            const pair = inspectBoxPair(a, b, args);
            if (args.includeVisibility) {
                pair.visibility = {method: 'face_sampling_and_scene_rays', edges: {[a.id]: edges(a), [b.id]: edges(b)}};
                const witnesses = pair.intersection?.hasVolume ? [[a, b], [b, a]].flatMap(([first, second]) => {
                    const witness = exteriorWitness(first, second, 0.02, scene, views, cache);
                    return witness ? [{cube: first.id, vertex: witness.vertex, face: witness.face, otherCube: second.id,
                        position: asArray(witness.point), protrusion: witness.distance, visibleViews: witness.visibleViews,
                        uncertainViews: witness.uncertainViews}] : [];
                }) : [];
                pair.possibleProtrusions = witnesses;
                pair.externalProtrusionRisk = witnesses.length ? 'potential' : 'undetermined';
            }
            if (pair.gap.suitableForFitting === 'possible') pair.suggestions = [{action: 'fit_gap_cube', sources: pair.cubeIds}];
            pairs.push(pair);
        }
    }
    const result = {pose: args.pose ?? 'viewport', cubeIds: boxes.map(box => box.id), totalPairs, offset,
        nextOffset: offset + pairs.length < totalPairs ? offset + pairs.length : null, pairs};
    if (!args.visualize || !pairs.length) return result;
    const shown = new Set(pairs.flatMap(pair => pair.cubeIds));
    return diagnosticPreview(result, cubes.filter(cube => shown.has(cube.uuid)), args, {relationships: pairs});
}

function inspectionSignature(box) {
    return JSON.stringify([box.vertices.map(point => point.toArray()), box.worldPivot.toArray(), box.cube?.visibility,
        box.faces.map(face => face.enabled)]);
}

function storeInspectionIssues(issues, pose, includeInflate, boxes) {
    if (!issues.length) return issues;
    const {revision} = projectState();
    let project = INSPECTION_ISSUES.get(Project);
    if (!project || project.revision !== revision) {
        project = {revision, issues: new Map()};
        INSPECTION_ISSUES.set(Project, project);
    }
    const index = new Map(boxes.map(box => [box.id, box]));
    const signatures = new Map();
    return issues.map(issue => {
        if (project.issues.size >= MAX_STORED_ISSUES) project.issues.delete(project.issues.keys().next().value);
        const record = {...issue, issueId: `issue-${THREE.MathUtils.generateUUID()}`, pose};
        const witnesses = issue.cubeIds.map(id => {
            if (!signatures.has(id)) signatures.set(id, inspectionSignature(index.get(id)));
            return signatures.get(id);
        });
        project.issues.set(record.issueId, {record, witnesses, includeInflate});
        return record;
    });
}

export function resolveInspectionIssue(issueId) {
    const project = typeof Project === 'undefined' ? null : INSPECTION_ISSUES.get(Project);
    const issue = project?.issues.get(issueId);
    if (!issue) throw modelError('ISSUE_NOT_FOUND', '找不到当前工程的检查条目，请重新运行检查。');
    const {record, witnesses, includeInflate} = issue;
    if (project.revision !== projectState().revision || record.cubeIds.some((id, index) => {
        const cube = Cube.all.find(cube => cube.uuid === id);
        return !cube || inspectionSignature(geometryFor(cube, {pose: record.pose, includeInflate})) !== witnesses[index];
    })) throw modelError('ISSUE_STALE', '工程或检查姿态已变化，请重新运行检查取得当前几何的 issueId。');
    return record;
}

function checkTool(kind, args, context) {
    const {signal} = context || {};
    if (signal?.aborted) throw modelError('INSPECTION_CANCELLED', '已取消模型检查。');
    const ignored = new Set((args.ignore ?? []).map(id => resolveNode(id)));
    const isIgnored = cube => {
        for (let node = cube; node && typeof node === 'object'; node = node.parent) if (ignored.has(node)) return true;
        return false;
    };
    const cubes = resolveCubes(args.ids, {includeChildren: args.includeChildren, all: !args.ids?.length})
        .filter(cube => !isIgnored(cube) && (args.includeHidden || cube.visibility !== false));
    const scene = sceneGeometry(cubes, args);
    const boxes = scene.slice(0, cubes.length);
    const options = {...args, scene};
    const finish = result => finishInspection(result, cubes, boxes, args);
    return signal
        ? runCancellableInspection(scanModelGeometry(boxes, kind, options), signal, Project, projectState().revision).then(finish)
        : finish(inspectModelGeometry(boxes, kind, options));
}

function finishInspection(result, cubes, boxes, args) {
    const offset = args.offset ?? 0;
    const limit = args.limit ?? 40;
    result.pose = args.pose ?? 'viewport';
    result.issues = storeInspectionIssues(result.issues.slice(offset, offset + limit), result.pose, args.includeInflate, boxes);
    result.visibilityMethod = 'finite_geometry_rays_and_texture_alpha_evidence';
    result.nextOffset = offset + result.issues.length < result.summary.issues ? offset + result.issues.length : null;
    if (!args.visualize || !cubes.length) return result;
    const shown = new Set(result.issues.flatMap(issue => issue.cubeIds));
    const visible = (shown.size ? cubes.filter(cube => shown.has(cube.uuid)) : cubes).slice(0, 24);
    const colors = {external_protrusion: '#ff4545', external_intersection: '#ab64f7', z_fighting: '#f8d84e', gap: '#58a7ff'};
    const visibleIds = new Set(visible.map(cube => cube.uuid));
    return diagnosticPreview(result, visible, args, {
        markers: result.issues.filter(issue => issue.cubeIds.every(id => visibleIds.has(id)))
            .map(issue => ({position: issue.worldPosition, color: colors[issue.type], label: issue.type})),
    });
}

export function relationshipTools(z) {
    const common = {
        ids: z.array(z.string()).min(1).max(500).optional().describe('方块或骨骼 UUID，也可使用唯一名称。'),
        includeChildren: z.boolean().optional(), visualize: z.boolean().optional(),
        pose: z.enum(['edit', 'viewport']).optional(), includeInflate: z.boolean().optional(),
        views: z.array(z.enum(Object.keys(viewDirections))).min(1).max(8).optional(),
        tolerance: z.number().positive().max(0.01).optional(), coplanarTolerance: z.number().positive().max(0.25).optional(),
        maxGap: z.number().positive().max(8).optional(), offset: z.number().int().nonnegative().optional(),
        limit: z.number().int().min(1).max(100).optional(),
    };
    const checkParameters = z.object({...common, ignore: z.array(z.string()).max(500).optional(),
        includeHidden: z.boolean().optional(), minFeature: z.number().positive().max(1).optional()});
    return [{
        name: 'inspect_cube_relationships',
        description: '测量方块之间的真实距离、最近顶点边面、SAT 相交、共面面积、共用下角及可见边。',
        parameters: z.object({...common, includeNearestVertices: z.boolean().optional(), includeNearestEdges: z.boolean().optional(),
            includeFaceDistances: z.boolean().optional(), includeIntersection: z.boolean().optional(),
            includeCoplanar: z.boolean().optional(), includeVisibility: z.boolean().optional()}),
        execute: relationshipTool,
    }, ...[
        ['silhouette', '检查可见的窄凸起、毛刺及尺寸异常的小块。'],
        ['intersections', '检查疑似可见的外部穿模和重复结构，并统计缺少外露证据的交叠。'],
        ['z_fighting', '检查具有可见重合面积的近共面和共面闪烁风险。'],
        ['gaps', '检查有相对端面或自由端证据的缝隙，以及疑似悬空结构。'],
    ].map(([kind, description]) => ({name: `inspect_${kind}`, description, parameters: checkParameters,
        execute: (args, context) => checkTool(kind, args, context)}))];
}
