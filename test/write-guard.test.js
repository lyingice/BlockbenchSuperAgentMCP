import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { z } from 'zod';
import { createWriteLedger, isModelWrite, protectSchema } from '../src/write-guard.js';
import { projectState } from '../src/transaction.js';

beforeEach(() => {
    globalThis.Project = { uuid: 'test-project' };
    globalThis.Modes = { selected: { id: 'edit' } };
});

function request(overrides) {
    const { projectId, revision } = projectState();
    return { projectId, expectedRevision: revision, operationId: 'submit-1', payload: { a: 1, b: 2 }, ...overrides };
}

test('写工具 schema 要求保护字段，预览工具依提交模式判断', () => {
    const base = z.object({ previewOnly: z.boolean().optional() });
    const guarded = protectSchema(z, { name: 'mirror_component', parameters: base });
    assert.equal(guarded.safeParse({}).success, false);
    assert.equal(guarded.safeParse(request()).success, true);
    for (const name of ['fit_gap_cube', 'rotate_linked_cubes']) {
        const schema = protectSchema(z, { name, parameters: base });
        assert.equal(schema.safeParse({}).success, true);
        assert.equal(isModelWrite(name, {}), false);
        assert.equal(isModelWrite(name, { previewOnly: false }), true);
        assert.equal(schema.parse(request()).expectedRevision, projectState().revision);
    }
});

test('幂等重试在同一工程返回首次提交结果并拒绝复用不同参数', async () => {
    const ledger = createWriteLedger();
    let count = 0;
    const args = request();
    const run = () => ({ created: [++count] });
    const result = await ledger.execute('mirror_component', args, run);
    const retry = await ledger.execute('mirror_component', { ...args, payload: { b: 2, a: 1 } }, run);
    assert.deepEqual(retry, result);
    assert.equal(count, 1);
    assert.equal(ledger.query(args).status, 'completed');
    await assert.rejects(ledger.execute('mirror_component', { ...args, payload: { a: 3 } }, run), { code: 'OPERATION_ID_CONFLICT' });
    await assert.rejects(ledger.execute('mirror_component', { ...args, projectId: 'other' }, run), { code: 'PROJECT_CHANGED' });
    await assert.rejects(ledger.execute('mirror_component', { ...args, operationId: 'stale', expectedRevision: 0 }, run), { code: 'REVISION_CONFLICT' });
    await assert.rejects(ledger.execute('fit_gap_cube', {}, run), { code: 'PROJECT_GUARD_REQUIRED' });
});

test('处理中不能重入，可查询最终结果，过期后清理', async () => {
    let time = 0;
    const ledger = createWriteLedger(() => time);
    const args = request();
    let complete;
    const work = ledger.execute('mirror_component', args, () => new Promise(resolve => { complete = resolve; }));
    assert.equal(ledger.query(args).status, 'pending');
    await assert.rejects(ledger.execute('mirror_component', args, () => {}), { code: 'OPERATION_PENDING' });
    complete({ ok: true });
    await work;
    assert.equal(ledger.query(args).status, 'completed');
    time += 15 * 60_000;
    assert.equal(ledger.query(args).status, 'unknown');
});
