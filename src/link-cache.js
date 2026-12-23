import { geometryFor, modelError, parentMatrix } from './geometry.js';

const trees = new Map();
const ttl = 10 * 60_000;
const pose = { pose: 'edit', includeInflate: false };

export function resetLinkCache() {
    trees.clear();
}

export function uvSignature(cube) {
    return JSON.stringify([cube.box_uv, cube.uv_offset, cube.mirror_uv, cube.autouv,
        Object.entries(cube.faces).map(([key, face]) => [key, face.uv, face.rotation, face.texture])]);
}

function fingerprint(cubes) {
    return JSON.stringify(cubes.map(cube => {
        const parents = [];
        for (let node = cube.parent; node instanceof Group; node = node.parent) {
            parents.push([node.uuid, node.origin, node.rotation, node.scale, node.getTypeBehavior?.('use_absolute_position')]);
        }
        return [cube.uuid, cube.from, cube.to, cube.origin, cube.rotation, cube.inflate, cube.stretch, cube.rescale,
            cube.mesh?.rotation.order || Format.euler_order, parents, parentMatrix(cube.parent, pose).elements,
            geometryFor(cube, pose).matrix.elements, cube.faces && uvSignature(cube)];
    }));
}

function prune(state, now) {
    for (const [id, tree] of trees) {
        if (tree.project !== Project || tree.projectId !== state.projectId || tree.revision !== state.revision ||
            now - tree.lastUsed >= ttl) trees.delete(id);
    }
}

export function cacheLinks(state, cubes, links, tolerance) {
    const now = Date.now();
    prune(state, now);
    const id = globalThis.crypto.randomUUID();
    const signature = fingerprint(cubes);
    if (trees.size >= 32) trees.delete(trees.keys().next().value);
    trees.set(id, { ...state, project: Project, cubes, links, tolerance, signature, lastUsed: now });
    return id;
}

export function readLinks(state, id, tolerance) {
    const now = Date.now();
    prune(state, now);
    const tree = trees.get(id);
    if (!tree || !tree.cubes.every(cube => Cube.all.includes(cube)) || tree.signature !== fingerprint(tree.cubes)) {
        trees.delete(id);
        throw modelError('STALE_LINK_TREE', '共边树已失效，请重新调用 trace_cube_links。');
    }
    if (tolerance !== undefined && tolerance !== tree.tolerance) {
        throw modelError('LINK_TOLERANCE_MISMATCH', '容差不同，请重新调用 trace_cube_links。');
    }
    trees.delete(id);
    tree.lastUsed = now;
    trees.set(id, tree);
    return { links: tree.links.map(link => ({ ...link })), tolerance: tree.tolerance };
}
