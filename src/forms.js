import {modelError, resolveCube, resolveNode} from './geometry.js';
import {assertBounds} from './modeling.js';
import {checkProject, projectParameters, runTransaction} from './transaction.js';

const sides = [['west', 'east'], ['down', 'up'], ['north', 'south']];
const limit = 256;

function shell({from, to, thickness, openFaces = [], name = 'shell'}) {
    const low = from.slice(), high = to.slice(), plans = [];
    sides.forEach(([negative, positive], axis) => {
        const innerLow = from[axis] + (openFaces.includes(negative) ? 0 : thickness);
        const innerHigh = to[axis] - (openFaces.includes(positive) ? 0 : thickness);
        if (innerLow >= innerHigh) throw modelError('INVALID_SIZE', '扣除壁厚后各轴都必须留有空腔。');
        if (!openFaces.includes(negative)) {
            const end = high.slice();
            end[axis] = innerLow;
            plans.push({name: `${name}_${negative}`, from: low.slice(), to: end});
        }
        if (!openFaces.includes(positive)) {
            const start = low.slice();
            start[axis] = innerHigh;
            plans.push({name: `${name}_${positive}`, from: start, to: high.slice()});
        }
        low[axis] = innerLow;
        high[axis] = innerHigh;
    });
    return plans;
}

function array({count, mode, step, center, axis = 'y', name}, source) {
    let displacement;
    if (mode === 'linear') {
        if (!step?.some(Boolean)) throw modelError('INVALID_STEP', '线性阵列需要非零 step。');
        displacement = i => step.map(value => value * i);
    } else {
        if (!center) throw modelError('INVALID_CENTER', '环形阵列需要 center。');
        const normal = new THREE.Vector3().setComponent('xyz'.indexOf(axis), 1);
        const pivot = new THREE.Vector3(...source.origin);
        const offset = new THREE.Vector3(...source.from).lerp(new THREE.Vector3(...source.to), 0.5)
            .sub(pivot).applyEuler(new THREE.Euler(...source.rotation.map(THREE.MathUtils.degToRad), globalThis.Format?.euler_order || 'ZYX'))
            .add(pivot).sub(new THREE.Vector3(...center));
        if (offset.clone().cross(normal).length() < 1e-8) throw modelError('INVALID_RADIUS', '原件中心不能位于阵列轴上。');
        displacement = i => offset.clone().applyAxisAngle(normal, 2 * Math.PI * i / count).sub(offset).toArray();
    }
    return Array.from({length: count - 1}, (_, index) => {
        const delta = displacement(index + 1);
        const move = point => point.map((value, axis) => value + delta[axis]);
        const faces = Object.fromEntries(Object.entries(source.faces).map(([key, face]) => [key, {
            ...(face.getUndoCopy?.() ?? face), texture: face.texture, uv: face.uv.slice(),
        }]));
        return {name: `${name ?? source.name}_${index + 2}`, from: move(source.from), to: move(source.to), origin: move(source.origin),
            rotation: source.rotation.slice(), inflate: source.inflate, stretch: source.stretch?.slice(), rescale: source.rescale,
            faces, box_uv: source.box_uv, uv_offset: source.uv_offset?.slice(), mirror_uv: source.mirror_uv, autouv: 0,
            shade: source.shade, color: source.color, light_emission: source.light_emission, render_order: source.render_order};
    });
}

function relief({grid, origin = [0, 0, 0], cellSize = 1, depth = 1, name = 'relief'}) {
    const width = grid[0].length;
    if (grid.some(row => row.length !== width)) throw modelError('INVALID_GRID', '矩阵各行必须等长。');
    const plans = [];
    let previous = new Map();
    for (const [y, row] of grid.entries()) {
        const current = new Map();
        for (let x = 0; x < width;) {
            const start = x, value = row[x++];
            while (row[x] === value) x++;
            if (!value) continue;
            const key = `${start}:${x}:${value}`;
            let plan = previous.get(key);
            if (!plan) {
                plan = {name: `${name}_${plans.length + 1}`, color: value - 1,
                    from: [origin[0] + start * cellSize, origin[1] + y * cellSize, origin[2]],
                    to: [origin[0] + x * cellSize, 0, origin[2] + depth]};
                plans.push(plan);
            }
            plan.to[1] = origin[1] + (y + 1) * cellSize;
            current.set(key, plan);
        }
        previous = current;
    }
    return plans;
}

function generate(type, args, build) {
    const {projectId, expectedRevision, previewOnly = true} = args;
    if (previewOnly === false && (!projectId || expectedRevision === undefined)) {
        throw modelError('PROJECT_GUARD_REQUIRED', '写操作需要 projectId 和 expectedRevision。');
    }
    const state = checkProject({projectId, expectedRevision, modes: ['edit']});
    const source = args.source ? resolveCube(args.source) : null;
    const parent = source ? source.parent : args.parent && args.parent !== 'root' ? resolveNode(args.parent) : 'root';
    if (parent !== 'root' && !(parent instanceof Group && Group.all.includes(parent))) {
        throw modelError('INVALID_PARENT', '父级必须是当前工程的骨骼或 root。');
    }
    for (let node = source ?? parent; node && node !== 'root'; node = node.parent) {
        if (node.locked) throw modelError('TARGET_LOCKED', `${node.name} 已锁定。`);
    }
    const plans = build(args, source);
    if (!plans.length || plans.length > limit) throw modelError('INVALID_COUNT', `每次必须新增 1 到 ${limit} 个方块。`);
    const detached = plans.map(spec => {
        if (!source) {
            spec.origin = spec.from.map((value, axis) => (value + spec.to[axis]) / 2);
            spec.autouv = 0;
            spec.color ??= 0;
            if (spec.from.some((value, axis) => value >= spec.to[axis])) throw modelError('INVALID_SIZE', '方块尺寸必须为正。');
        }
        if (![...spec.from, ...spec.to, ...spec.origin].every(Number.isFinite)) throw modelError('INVALID_SIZE', '坐标必须是有限数值。');
        const cube = new Cube(spec);
        assertBounds(cube, spec.from, spec.to);
        return cube;
    });
    if (previewOnly === false) {
        runTransaction(type, {projectId: state.projectId, expectedRevision: state.revision, outliner: true, operation: {type, ...args}}, tx => {
            for (const cube of detached) {
                tx.createCube(cube, parent);
                assertBounds(cube, cube.from, cube.to);
            }
        });
    }
    const cubes = detached.map(({name, uuid, from, to, origin, rotation, color}) => ({name, from: from.slice(), to: to.slice(),
        origin: origin.slice(), rotation: rotation.slice(), color, ...(previewOnly ? {} : {uuid})}));
    return {...checkProject(), previewOnly, applied: previewOnly === false, count: cubes.length, cubes,
        parent: parent.uuid ?? 'root', texturePolicy: source ? 'shared_source_uv' : 'graybox_no_texture_write'};
}

export function formTools(z) {
    const vector = z.array(z.number().finite()).length(3);
    const positive = z.number().finite().positive();
    const parent = z.string().min(1).optional();
    function tool(name, description, fields, build) {
        const parameters = z.object({...projectParameters(z), name: z.string().min(1).max(100).optional(),
            previewOnly: z.boolean().default(true), ...fields});
        return {name, description, parameters, execute: args => generate(name, parameters.parse(args), build)};
    }
    return [
        tool('create_hollow_shell', '按父级模型坐标分割无体积重叠的空心长方体，可指定开口。默认预览；灰模，不分配 UV 或改贴图。',
            {from: vector, to: vector, thickness: positive, openFaces: z.array(z.enum(sides.flat())).max(6).optional(), parent}, shell),
        tool('create_cube_array', '同父级阵列，count 含原件。linear 按 step 平移；radial 绕 center 和 axis 等分整圈，不改变朝向。默认预览；共享原件 UV 和贴图，不写像素。',
            {source: z.string().min(1), count: z.number().int().min(2).max(limit + 1), mode: z.enum(['linear', 'radial']),
                step: vector.optional(), center: vector.optional(), axis: z.enum(['x', 'y', 'z']).optional()}, array),
        tool('create_grid_relief', '矩阵从左下沿 +X、+Y 排列，沿 +Z 挤出。0 留空，1..8 为灰模标记色，不绘制贴图。合并同色连续行段和相邻等宽同位置行段，最多新增 256 块，默认预览。',
            {grid: z.array(z.array(z.number().int().min(0).max(8)).min(1).max(128)).min(1).max(128),
                origin: vector.optional(), cellSize: positive.optional(), depth: positive.optional(), parent}, relief),
    ];
}
