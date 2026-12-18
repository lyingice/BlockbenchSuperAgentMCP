import { modelError } from './geometry.js';

let revisions = new WeakMap();
let nextRevision = Date.now() * 1000;

function activeProject() {
    return typeof Project === 'undefined' ? null : Project;
}

function advanceRevision() {
    const project = activeProject();
    if (project) revisions.set(project, ++nextRevision);
}

export function installProjectState() {
    const events = ['finished_edit', 'undo', 'redo'];
    events.forEach(event => Blockbench.on(event, advanceRevision));
    return () => {
        events.forEach(event => Blockbench.removeListener(event, advanceRevision));
        revisions = new WeakMap();
    };
}

export function projectState() {
    const project = activeProject();
    if (project && !revisions.has(project)) revisions.set(project, ++nextRevision);
    return {
        projectId: project?.uuid ?? null,
        revision: project ? revisions.get(project) : null,
        mode: Modes.selected?.id ?? null,
    };
}

export function checkProject({ projectId, expectedRevision, modes } = {}) {
    const state = projectState();
    if (projectId !== undefined && projectId !== state.projectId) {
        throw modelError('PROJECT_CHANGED', '当前工程与请求的 projectId 不一致。', state);
    }
    if (state.projectId === null) throw modelError('NO_PROJECT', '请先打开 Blockbench 工程。', state);
    if (expectedRevision !== undefined && state.revision !== expectedRevision) {
        throw modelError('REVISION_CONFLICT', '工程在上次读取后已修改，请重新获取状态。', state);
    }
    if (modes && !modes.includes(state.mode)) {
        throw modelError('INVALID_MODE', `当前模式为 ${state.mode}，此操作需要 ${modes.join(' / ')}。`, { ...state, requiredModes: modes });
    }
    return state;
}

function unique(items) {
    return [...new Set(items || [])];
}

function addToParent(node, parent) {
    if (parent instanceof Group && Group.all.includes(parent)) node.addTo(parent);
    else if (parent == null || parent === 'root') node.addTo('root');
    else throw modelError('INVALID_PARENT', '目标父骨骼已不存在于当前工程。');
}

function trackedScope(aspects) {
    return {
        elements: new Set(aspects.elements),
        groups: aspects.groups && new Set(aspects.groups),
        textures: aspects.textures && new Set(aspects.textures),
    };
}

function createContext(scope, aspects, callbacks) {
    return {
        createCube(spec, parent) {
            if (!aspects.outliner) throw modelError('UNDO_SCOPE', '创建方块需要保存大纲树。');
            const cube = spec instanceof Cube ? spec : new Cube(spec);
            if (Outliner.elements.includes(cube)) throw modelError('ALREADY_INITIALIZED', '方块已经存在于工程中。');
            scope.elements.add(cube);
            addToParent(cube, parent);
            cube.init();
            return cube;
        },
        createGroup(spec, parent) {
            if (!aspects.outliner || !scope.groups) throw modelError('UNDO_SCOPE', '创建骨骼需要保存骨骼和大纲树。');
            const group = spec instanceof Group ? spec : new Group(spec);
            if (Group.all.includes(group)) throw modelError('ALREADY_INITIALIZED', '骨骼已经存在于工程中。');
            scope.groups.add(group);
            addToParent(group, parent);
            group.init();
            return group;
        },
        remove(node) {
            if (!aspects.outliner) throw modelError('UNDO_SCOPE', '删除元素需要保存大纲树。');
            function assertTracked(item) {
                if (item instanceof Group && scope.groups?.has(item)) {
                    const touched = globalThis.Animator?.animations?.filter(animation => animation.animators?.[item.uuid]) || [];
                    if (touched.some(animation => !aspects.animations?.includes(animation))) {
                        throw modelError('UNDO_SCOPE', `删除骨骼 ${item.name} 需要保存关联动画。`);
                    }
                    item.children.forEach(assertTracked);
                } else if (!scope.elements.has(item)) {
                    throw modelError('UNDO_SCOPE', `删除范围没有包含 ${item.name}。`);
                }
            }
            assertTracked(node);
            node.remove();
        },
        reparent(node, parent) {
            const canMove = node instanceof Group ? scope.groups?.has(node) : scope.elements.has(node);
            if (!aspects.outliner || !canMove) throw modelError('UNDO_SCOPE', '改动层级需要保存移动对象和大纲树。');
            for (let ancestor = parent; ancestor instanceof Group; ancestor = ancestor.parent) {
                if (ancestor === node) throw modelError('INVALID_PARENT', '骨骼不能移入自己或自己的子骨骼。');
            }
            addToParent(node, parent);
            node.preview_controller?.updateAll(node);
            node.forEachChild?.(child => child.preview_controller?.updateAll(child));
        },
        afterCommit(callback) {
            callbacks.push(callback);
        },
        cancel() {
            throw modelError('EDIT_CANCELLED', '已取消本次编辑。');
        },
    };
}

function afterAspects(before, scope) {
    const elements = new Set(Outliner.elements);
    const groups = before.groups && new Set(Group.all);
    const textures = before.textures && new Set(Texture.all);
    return {
        ...before,
        elements: [...scope.elements].filter(item => elements.has(item)),
        ...(groups ? { groups: [...scope.groups].filter(item => groups.has(item)) } : {}),
        ...(textures ? { textures: [...scope.textures].filter(item => textures.has(item)) } : {}),
    };
}

export function runTransaction(label, options, mutate) {
    const state = checkProject({ modes: ['edit'], ...options });
    const project = activeProject();
    const undo = Undo;
    if (undo.current_save || globalThis.Transformer?.dragging || globalThis.Painter?.painting) {
        throw modelError('EDIT_IN_PROGRESS', '请先结束当前 Blockbench 编辑。');
    }
    const previousSelection = undo.current_selection_save;
    const callbacks = [];
    const aspects = { elements: unique(options.elements), selection: true };
    if (options.groups || options.outliner) aspects.groups = unique(options.groups);
    if (options.outliner) aspects.outliner = true;
    if (options.textures || options.bitmap) aspects.textures = unique(options.textures);
    if (options.animations) aspects.animations = unique(options.animations);
    if (options.bitmap) aspects.bitmap = true;
    if (options.uv_mode) aspects.uv_mode = true;
    const scope = trackedScope(aspects);
    const saved = project.saved;
    const oldHistory = [...undo.history];
    const oldIndex = undo.index;
    let before;
    let selection;
    let result;
    let entry;
    try {
        before = undo.initEdit(aspects);
        selection = undo.current_selection_save;
        result = mutate(createContext(scope, aspects, callbacks));
        if (result?.then) throw modelError('ASYNC_TRANSACTION', '原子编辑只支持同步提交。');
        if (result?.ok === false) throw modelError(result.code || 'EDIT_FAILED', result.error || '建模操作失败。', result);
        if (activeProject() !== project) throw modelError('PROJECT_CHANGED', '编辑期间切换了工程。');
        entry = undo.finishEdit(label, afterAspects(aspects, scope));
        if (!entry) throw modelError('UNDO_COMMIT_FAILED', 'Blockbench 没有生成撤销记录。');
        if (undo.current_selection_save === selection) delete undo.current_selection_save;
    } catch (error) {
        before ??= undo.current_save;
        selection ??= undo.current_selection_save;
        if (!before) throw error;
        try {
            if (activeProject() !== project) throw modelError('PROJECT_CHANGED', '回滚时活动工程已变更。');
            // 删除的对象只在 before 中存在。新对象只必须出现在作为 reference 的 after 中。
            const reference = new before.constructor(afterAspects(aspects, scope));
            undo.loadSave(before, reference);
            selection?.load();
            undo.cancelEdit(false);
            if (previousSelection) undo.current_selection_save = previousSelection;
            else delete undo.current_selection_save;
            undo.history.splice(0, undo.history.length, ...oldHistory);
            undo.index = oldIndex;
            project.saved = saved;
            revisions.set(project, state.revision);
            Blockbench.dispatchEvent('ysm_model_cancelled', { operation: options.operation, undoLabel: label, code: error.code });
        } catch (rollbackError) {
            throw modelError('ROLLBACK_FAILED', '编辑失败，Blockbench 回滚也未完成。', {
                editError: error.message, rollbackError: rollbackError.message,
            });
        }
        throw error;
    }
    callbacks.forEach(callback => callback());
    if (options.operation) {
        Blockbench.dispatchEvent('ysm_model_operation', { operation: options.operation, projectId: state.projectId, undoLabel: label, entry, replayOrigin: 'ysm_modeling' });
    }
    return result;
}

export function projectParameters(z) {
    return { projectId: z.string().optional(), expectedRevision: z.number().int().nonnegative().optional() };
}

export function stateTools(z) {
    return [{
        name: 'get_model_project_state',
        description: '读取当前工程 UUID、编辑修订号和 Blockbench 模式。用于预览和写操作之间的工程一致性检查。',
        parameters: z.object({}),
        execute: projectState,
    }];
}
