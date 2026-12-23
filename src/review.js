import { modelError, resolveCubes } from './geometry.js';
import { renderComponent } from './preview.js';
import { checkProject, projectParameters, projectState } from './transaction.js';

const reviews = new Map();
const lifetime = 10 * 60 * 1000;
const views = ['front', 'back', 'left', 'right', 'top', 'bottom', 'iso_front_left', 'iso_front_right', 'iso_bottom_left'];
let active;
let listening = false;

function finish(record, status, feedback = '') {
    if (record.status !== 'pending') return;
    Object.assign(record, { status, feedback, finishedAt: Date.now() });
    if (active?.record !== record) return;
    const { dialog, timer, panel } = active;
    active = undefined;
    clearTimeout(timer);
    panel.remove();
    dialog.hide();
}

function invalidate(record) {
    if (record.status === 'approved') record.status = 'stale';
    else if (record.status === 'pending') finish(record, 'stale');
}

function leaveProject() {
    reviews.forEach(invalidate);
}

function refresh() {
    const state = projectState();
    for (const record of reviews.values()) {
        if (record.projectId !== state.projectId || record.revision !== state.revision) invalidate(record);
        else if (record.status === 'pending') {
            if (Date.now() >= record.expiresAt) finish(record, 'expired');
            else if (!active?.panel.isConnected) finish(record, 'closed');
        }
    }
    return state;
}

export function resetReviews() {
    if (active) finish(active.record, 'closed');
    reviews.clear();
    if (listening) {
        Blockbench.removeListener('unselect_project', leaveProject);
        Blockbench.removeListener('select_project', leaveProject);
        listening = false;
    }
}

function getReview({ id }) {
    const state = refresh();
    const snapshot = record => ({ ...record, targets: [...record.targets], views: [...record.views],
        approved: record.status === 'approved', currentProjectId: state.projectId, currentRevision: state.revision });
    if (!id) return { reviews: Array.from(reviews.values(), snapshot).reverse() };
    if (!reviews.has(id)) throw modelError('REVIEW_NOT_FOUND', '找不到该审查记录，请查询近期记录。');
    return snapshot(reviews.get(id));
}

function showCard(record, image) {
    const panel = document.createElement('div');
    panel.style.cssText = 'display:grid;gap:8px;max-height:70vh;overflow:auto;overflow-wrap:anywhere';
    function add(tag, text) {
        const node = document.createElement(tag);
        node.textContent = text;
        panel.append(node);
        return node;
    }
    add('strong', record.title);
    add('small', `工程 ${record.projectId} · 修订 ${record.revision} · 仅审查以下 ${record.cubeCount} 个方块（编辑姿态）`);
    add('small', record.targets.join('、'));
    const preview = add('img', '');
    preview.alt = record.views.join(' / ');
    preview.style.cssText = 'display:block;width:100%;max-height:41vh;object-fit:contain';
    preview.src = image;
    add('p', record.question).style.whiteSpace = 'pre-wrap';
    const input = add('textarea', '');
    input.placeholder = '作者反馈（可选，最多 2000 字）';
    input.maxLength = 2000;
    input.rows = 3;
    const actions = add('div', '');
    actions.style.cssText = 'display:flex;gap:8px;justify-content:flex-end';
    for (const [status, label] of [['rework', '返工'], ['approved', '批准此修订']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', event => {
            if (!event.isTrusted || active?.record !== record || !button.isConnected) return;
            refresh();
            if (record.status !== 'pending' || !preview.complete || !preview.naturalWidth) return;
            finish(record, status, input.value.trim().slice(0, 2000));
        });
        actions.append(button);
    }
    // Native dialog confirmation can also be invoked programmatically; it only dismisses the card.
    const close = () => finish(record, 'closed');
    const dialog = new Dialog('ysm_model_review', {
        title: 'YSM · 作者审查（10 分钟内有效）', width: 680, lines: [], buttons: ['关闭'], confirmIndex: 0, cancelIndex: 0,
        onConfirm: close, onCancel: close, onButton: close,
    });
    dialog.show();
    const content = dialog.object?.querySelector('.dialog_content');
    if (!content) {
        dialog.hide();
        throw modelError('REVIEW_UI_UNAVAILABLE', '无法打开 Blockbench 审查卡片。');
    }
    content.replaceChildren(panel);
    active = { record, panel, dialog, timer: setTimeout(() => finish(record, 'expired'), lifetime) };
}

function requestReview(args) {
    refresh();
    const { projectId, revision } = checkProject(args);
    if (active) throw modelError('REVIEW_PENDING', '已有待审卡片，请先等待作者处理。', { id: active.record.id });
    if (typeof Dialog !== 'function' || typeof document === 'undefined') {
        throw modelError('REVIEW_UI_UNAVAILABLE', '需要 Blockbench 原生对话框。');
    }
    const { title, question, targets, views = ['front', 'right', 'iso_front_right'] } = args;
    if (new Set(views).size !== views.length) throw modelError('INVALID_PARAMETERS', '请指定不同视角。');
    const cubes = resolveCubes(targets);
    if (!cubes.length || cubes.length > 512) throw modelError('REVIEW_TARGET_LIMIT', '一次审查需要 1 至 512 个方块。');
    const { image } = renderComponent(cubes, { views, columns: 2, width: 320, height: 320, pose: 'edit', contextMode: 'isolate' });
    checkProject({ projectId, expectedRevision: revision });
    if (!listening) {
        Blockbench.on('unselect_project', leaveProject);
        Blockbench.on('select_project', leaveProject);
        listening = true;
    }
    const createdAt = Date.now();
    const record = { id: `review-${crypto.randomUUID()}`, projectId, revision, title, question, targets: [...targets],
        views: [...views], cubeCount: cubes.length, createdAt, expiresAt: createdAt + lifetime, status: 'pending', feedback: '' };
    showCard(record, image);
    reviews.set(record.id, record);
    if (reviews.size > 20) reviews.delete(reviews.keys().next().value);
    return getReview(record);
}

export function reviewTools(z) {
    const text = max => z.string().trim().min(1).max(max);
    return [{
        name: 'request_model_review', description: '对指定方块或骨骼打开作者审查卡片。不会自动批准；用返回的 id 查询反馈。',
        parameters: z.object({ ...projectParameters(z), targets: z.array(text(128)).min(1).max(32), title: text(100), question: text(500),
            views: z.array(z.enum(views)).min(2).max(4).optional() }).strict(),
        execute: requestReview,
    }, {
        name: 'get_model_review', description: '按 id 查询作者反馈，省略 id 返回最近 20 条。仅 approved 为 true 表示当前工程修订已获批准。',
        parameters: z.object({ id: text(80).optional() }).strict(),
        execute: getReview,
    }];
}
