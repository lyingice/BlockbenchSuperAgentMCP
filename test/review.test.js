import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { z } from 'zod';

const bundle = await build({
    stdin: { contents: "export * from './review.js'; export { installProjectState } from './transaction.js';",
        resolveDir: fileURLToPath(new URL('../src/', import.meta.url)) },
    bundle: true, write: false, format: 'esm', plugins: [{ name: 'mock-preview', setup(builder) {
        builder.onLoad({ filter: /[\\/]preview\.js$/ }, () => ({ contents:
            'export function renderComponent(cubes, options) { globalThis.rendered = { cubes, options }; return { image: "data:image/png;base64,AAAA" }; }' }));
    } }],
});
const { reviewTools, resetReviews, installProjectState } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`);
const [request, query] = reviewTools(z);
const input = { targets: ['head'], title: '<img onerror=evil()>', question: '轮廓是否自然？' };
const open = (args = {}) => request.execute(request.parameters.parse({ ...input, ...args }));
const get = id => query.execute(query.parameters.parse({ id }));

function fixture(t) {
    const handlers = new Map();
    const nodes = [];
    globalThis.Blockbench = { on: (key, fn) => handlers.set(key, fn), removeListener: key => handlers.delete(key) };
    globalThis.Project = { uuid: 'artist' };
    globalThis.Modes = { selected: { id: 'edit' } };
    globalThis.Group = class Group { static all = []; };
    globalThis.Cube = class Cube { static all = []; };
    Cube.all.push(Object.assign(new Cube(), { uuid: 'head' }));
    globalThis.document = { createElement(tag) {
        const node = { tag, style: {}, isConnected: true, value: '', complete: true, naturalWidth: 640,
            set innerHTML(value) { assert.fail(value); }, append() {}, remove() { this.isConnected = false; },
            addEventListener(type, fn) { this[type] = fn; } };
        nodes.push(node);
        return node;
    } };
    let dialog;
    globalThis.Dialog = class Dialog {
        constructor(id, options) { dialog = this; this.options = options; }
        show() { this.object = { querySelector: () => ({ replaceChildren: node => { this.panel = node; } }) }; }
        hide() { this.hidden = true; }
    };
    const stop = installProjectState();
    t.after(() => { resetReviews(); stop(); });
    return { handlers, dialog: () => dialog, find: tag => nodes.findLast(node => node.tag === tag),
        click: (trusted, label = '批准此修订') => nodes.findLast(node => node.textContent === label).click({ isTrusted: trusted }) };
}

test('卡片仅接受可信点击，不接受 MCP 决策字段、合成事件或未加载的图', t => {
    const { find, click, dialog } = fixture(t);
    const { id, revision } = open();
    assert.equal(find('strong').textContent, input.title);
    assert.equal(find('img').src, 'data:image/png;base64,AAAA');
    assert.deepEqual(rendered.options.views, ['front', 'right', 'iso_front_right']);
    assert.deepEqual(rendered.cubes, Cube.all);
    assert.throws(() => open(), { code: 'REVIEW_PENDING' });
    assert.equal(request.parameters.safeParse({ ...input, approved: true }).success, false);
    assert.equal(query.parameters.safeParse({ id, status: 'approved' }).success, false);
    click(false);
    assert.equal(get(id).status, 'pending');
    find('img').complete = false;
    click(true);
    assert.equal(get(id).approved, false);
    find('img').complete = true;
    find('textarea').value = '  通过  ';
    click(true);
    assert.equal(dialog().hidden, true);
    assert.equal(get(id).feedback, '通过');
    assert.equal(get(id).revision, revision);
    assert.equal(get(id).approved, true);
    dialog().options.onCancel();
    assert.equal(get(id).approved, true);
});

test('返工反馈、原生关闭、过期和迟到事件均不能批准', t => {
    const { find, click, dialog } = fixture(t);
    const first = open();
    find('textarea').value = '调整下巴';
    click(true, '返工');
    assert.equal(get(first.id).status, 'rework');
    assert.equal(get(first.id).feedback, '调整下巴');
    for (const action of ['onConfirm', 'onButton', 'onCancel']) {
        const { id } = open();
        dialog().options[action]();
        click(true);
        assert.equal(get(id).status, 'closed');
    }
    const last = open();
    t.mock.method(Date, 'now', () => last.expiresAt);
    click(true);
    assert.equal(get(last.id).status, 'expired');
    assert.equal(get().reviews[0].id, last.id);
    assert.ok(get().reviews.every(record => !record.approved));
});

test('切换再切回、修改、撤销和关闭工程后批准失效，保留原始修订', t => {
    const { handlers, click } = fixture(t);
    for (const event of ['finished_edit', 'undo', 'redo', 'unselect_project', 'select_project']) {
        const first = open();
        click(true);
        const second = open();
        handlers.get(event)();
        click(true);
        assert.equal(get(first.id).status, 'stale');
        assert.equal(get(second.id).status, 'stale');
        assert.equal(get(first.id).revision, first.revision);
        if (event === 'undo') assert.notEqual(get(first.id).currentRevision, first.revision);
    }
    const { id } = open();
    click(true);
    globalThis.Project = null;
    assert.equal(get(id).currentProjectId, null);
    assert.equal(get(id).approved, false);
});

test('限制参数、展开数量与历史；卸载清理对话框和监听器', t => {
    const { handlers, dialog } = fixture(t);
    assert.throws(() => open({ targets: [] }));
    assert.throws(() => open({ views: ['front', 'front'] }), { code: 'INVALID_PARAMETERS' });
    assert.throws(() => open({ expectedRevision: 1 }), { code: 'REVISION_CONFLICT' });
    Group.all.push(Object.assign(new Group(), { uuid: 'huge', children: Array.from({ length: 513 }, () => new Cube()) }));
    assert.throws(() => open({ targets: ['huge'] }), { code: 'REVIEW_TARGET_LIMIT' });
    const first = open();
    for (let i = 0; i < 20; i++) {
        dialog().options.onCancel();
        open();
    }
    assert.equal(get().reviews.length, 20);
    assert.throws(() => get(first.id), { code: 'REVIEW_NOT_FOUND' });
    resetReviews();
    assert.equal(dialog().hidden, true);
    assert.equal(handlers.has('select_project'), false);
    assert.deepEqual(get().reviews, []);
});
