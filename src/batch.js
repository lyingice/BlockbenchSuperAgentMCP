import { modelError, resolveCube, resolveNode } from './geometry.js';
import { assertBounds } from './modeling.js';
import { checkProject, projectParameters, projectState, runTransaction } from './transaction.js';

function findParent(id) {
    if (!id || id === 'root') return 'root';
    const parent = resolveNode(id);
    if (!(parent instanceof Group)) throw modelError('INVALID_PARENT', `${id} 不是骨骼。`);
    return parent;
}

function batchPrimitives(z) {
    const number = z.number().finite();
    const vector = z.tuple([number, number, number]);
    const guard = projectParameters(z);
    return {
        create_cube: {
            parameters: z.object({
                ...guard, name: z.string().min(1).max(128), from: vector, to: vector,
                origin: vector.optional(), rotation: vector.optional(), inflate: number.optional(), parent: z.string().optional(),
            }),
            prepare({ parent, projectId, expectedRevision, ...spec }) {
                const group = findParent(parent);
                const prepared = new Cube(spec);
                assertBounds(prepared, prepared.from, prepared.to);
                return { apply: tx => {
                    const cube = tx.createCube(prepared, group);
                    return { created: [{ uuid: cube.uuid, name: cube.name }] };
                } };
            },
        },
        update_cube: {
            parameters: z.object({
                ...guard, id: z.string(), from: vector.optional(), to: vector.optional(), origin: vector.optional(),
                rotation: vector.optional(), inflate: number.optional(),
                faceUv: z.object({ face: z.enum(['north', 'east', 'south', 'west', 'up', 'down']), uv: z.tuple([number, number, number, number]) }).optional(),
            }),
            prepare({ id, faceUv, projectId, expectedRevision, ...changes }) {
                const cube = resolveCube(id);
                if (faceUv && cube.box_uv) throw modelError('PER_FACE_UV_REQUIRED', '逐面 UV 修改需要关闭 Box UV。');
                if (!faceUv && !Object.keys(changes).length) throw modelError('EMPTY_EDIT', '请指定需要修改的方块属性。');
                const proposed = Object.assign(Object.create(Object.getPrototypeOf(cube)), cube, changes);
                assertBounds(proposed, proposed.from, proposed.to);
                return { apply: () => {
                    cube.extend(changes);
                    if (faceUv) cube.faces[faceUv.face].uv = [...faceUv.uv];
                    cube.preview_controller.updateAll(cube);
                    return { updated: [{ uuid: cube.uuid, name: cube.name }] };
                } };
            },
        },
        create_group: {
            parameters: z.object({ ...guard, name: z.string().min(1).max(128), origin: vector.optional(), rotation: vector.optional(), parent: z.string().optional() }),
            prepare({ parent, projectId, expectedRevision, ...spec }) {
                const group = findParent(parent);
                return { apply: tx => {
                    const created = tx.createGroup(spec, group);
                    return { created: [{ uuid: created.uuid, name: created.name }] };
                } };
            },
        },
        delete_node: {
            parameters: z.object({ ...guard, id: z.string() }),
            prepare({ id }) {
                const node = resolveNode(id);
                return { apply: tx => {
                    tx.remove(node);
                    return { deleted: [{ uuid: node.uuid, name: node.name }] };
                } };
            },
        },
        reparent_node: {
            parameters: z.object({ ...guard, id: z.string(), parent: z.string() }),
            prepare({ id, parent }) {
                const node = resolveNode(id);
                const group = findParent(parent);
                return { apply: tx => {
                    tx.reparent(node, group);
                    return { updated: [{ uuid: node.uuid, parent: group.uuid ?? null }] };
                } };
            },
        },
    };
}

function mapReferences(value, read) {
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(item => mapReferences(item, read));
    if (Object.hasOwn(value, 'ref')) {
        if (typeof value.ref !== 'string' || (value.path !== undefined && typeof value.path !== 'string') ||
            Object.keys(value).some(key => key !== 'ref' && key !== 'path')) {
            throw modelError('INVALID_REFERENCE', '步骤引用必须使用 {ref, path?}。');
        }
        return read(value.ref, value.path);
    }
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapReferences(item, read)]));
}

function parseStep(definition, args, index) {
    const parsed = definition.parameters.safeParse(args);
    if (!parsed.success) throw modelError('INVALID_OPERATION_PARAMETERS', `第 ${index + 1} 步的参数无效。`, parsed.error.issues);
    return parsed.data;
}

function preflight(operations, definitions) {
    const previousKeys = new Set();
    return operations.map(({ type, key, args, ...fields }, index) => {
        const definition = definitions.get(type);
        if (!definition) throw modelError('UNSUPPORTED_OPERATION', `第 ${index + 1} 步 ${type} 无法加入原子批量。`);
        if (key && previousKeys.has(key)) throw modelError('DUPLICATE_OPERATION_KEY', `步骤标识 ${key} 重复。`);
        if (args && Object.keys(fields).length) {
            throw modelError('INVALID_OPERATION_PARAMETERS', `第 ${index + 1} 步请统一使用 args 或内联参数。`);
        }
        const raw = args || fields;
        let hasReferences = false;
        mapReferences(raw, ref => {
            if (!previousKeys.has(ref)) throw modelError('INVALID_REFERENCE', `第 ${index + 1} 步引用了不存在或尚未执行的步骤 ${ref}。`);
            hasReferences = true;
        });
        if (key) previousKeys.add(key);
        const parsed = hasReferences ? undefined : parseStep(definition, raw, index);
        if (parsed && (parsed.projectId !== undefined || parsed.expectedRevision !== undefined)) checkProject(parsed);
        return { type, key, definition, raw, parsed };
    });
}

function resultReference(results, key, path = '') {
    let item = results.get(key);
    for (const part of path ? path.split('.') : []) {
        if (item == null || !Object.hasOwn(item, part)) throw modelError('INVALID_REFERENCE_PATH', `步骤 ${key} 没有返回 ${path}。`);
        item = item[part];
    }
    return item;
}

function usesIndependentUv(options) {
    return (options.uvPolicy && options.uvPolicy.independent !== false) || options.uvLayout === 'independent' || options.inheritUVScale || options.uvDensity !== undefined ||
        (options.segmentDefaults && usesIndependentUv(options.segmentDefaults)) ||
        [options.segments, options.layers, options.adjustments].some(items => items?.some(usesIndependentUv));
}

function needsBitmap({ type, parsed }) {
    if (type === 'apply_gap_candidate' || type === 'assign_uv_inherit_density') return true;
    if (!['adaptive_vertex_extrude', 'create_bent_cube_chain', 'create_edge_trim', 'create_layered_cubes', 'mirror_component'].includes(type)) return false;
    return !parsed || usesIndependentUv(parsed);
}

export function batchTools(z, tools, preparers) {
    const definitions = new Map(Object.entries(batchPrimitives(z)));
    for (const tool of tools) {
        if (Object.hasOwn(preparers, tool.name)) definitions.set(tool.name, { parameters: tool.parameters, prepare: preparers[tool.name] });
    }
    return [{
        name: 'apply_model_operations',
        description: `顺序提交多个建模编辑，失败时原生回滚，成功后只有一条撤销。支持 ${[...definitions.keys()].join('、')}。`,
        parameters: z.object({
            ...projectParameters(z), undoLabel: z.string().min(1).max(120).optional(),
            operations: z.array(z.object({
                type: z.string(), key: z.string().min(1).max(80).optional(), args: z.record(z.string(), z.unknown()).optional(),
            }).passthrough()).min(1).max(64).describe('支持内联参数或 args 对象。引用之前操作的结果可用 {ref:"step",path:"created.0.uuid"}。'),
        }),
        execute(args) {
            const state = checkProject({ ...args, modes: ['edit'] });
            const steps = preflight(args.operations, definitions);
            const bitmap = steps.some(needsBitmap);
            const animations = steps.some(step => step.type === 'delete_node') ? globalThis.Animator?.animations : undefined;
            const edited = runTransaction(args.undoLabel || 'YSM 批量建模', {
                projectId: state.projectId, expectedRevision: state.revision, outliner: true,
                elements: [...Outliner.elements], groups: [...Group.all], animations,
                ...(bitmap ? { textures: [...Texture.all], bitmap, uv_mode: true } : {}),
                operation: { type: 'apply_model_operations', operations: args.operations },
            }, tx => {
                const references = new Map();
                return steps.map(({ type, key, definition, raw, parsed }, index) => {
                    try {
                        const values = parsed ?? parseStep(definition, mapReferences(raw, (ref, path) => resultReference(references, ref, path)), index);
                        if (values.projectId !== undefined || values.expectedRevision !== undefined) checkProject(values);
                        const plan = definition.prepare(values);
                        if (!plan || plan.ok === false || typeof plan.apply !== 'function') {
                            throw modelError(plan?.code || 'OPERATION_PREPARE_FAILED', plan?.error || '无法为操作准备编辑。', plan);
                        }
                        const result = plan.apply(tx);
                        if (result?.then) throw modelError('ASYNC_TRANSACTION', '批量编辑不支持异步操作。');
                        if (result?.ok === false) throw modelError(result.code || 'EDIT_FAILED', result.error || '操作失败。', result);
                        if (key) references.set(key, result);
                        return { type, ...(key ? { key } : {}), result };
                    } catch (error) {
                        throw modelError(error.code || 'EDIT_FAILED', `第 ${index + 1} 步 ${type} 失败。${error.message}`, error.details);
                    }
                });
            });
            return { ok: true, ...projectState(), operations: edited };
        },
    }];
}
