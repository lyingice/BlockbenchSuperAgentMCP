import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { cancelAllInspections, inspectionControlTools, inspectionSchema, runInspection } from '../src/inspection-control.js';

const [cancel] = inspectionControlTools(z);

test('检查编号只作用于当前项目，取消不会污染下次扫描', async () => {
    globalThis.Project = { uuid: 'active' };
    globalThis.Modes = { selected: { id: 'edit' } };
    const tool = { name: 'inspect_silhouette', parameters: z.object({}), execute: (_args, { signal }) => new Promise(resolve => {
        signal.addEventListener('abort', () => resolve('cancelled'), { once: true });
    }) };
    const args = inspectionSchema(z, tool).parse({ inspectionId: 'scan' });
    try {
        const result = runInspection(tool, args);
        await assert.rejects(runInspection(tool, args), { code: 'INSPECTION_ID_IN_USE' });
        assert.throws(() => cancel.execute({ projectId: 'other', inspectionId: 'scan' }), { code: 'PROJECT_CHANGED' });
        assert.equal(cancel.execute({ projectId: 'active', inspectionId: 'scan' }).status, 'cancellation_requested');
        assert.equal(await result, 'cancelled');
        assert.equal(cancel.execute({ projectId: 'active', inspectionId: 'scan' }).status, 'unknown');
        assert.equal(await runInspection({ ...tool, execute: (_args, context) => context.signal.aborted }, args), false);
    } finally { cancelAllInspections(); }
});
