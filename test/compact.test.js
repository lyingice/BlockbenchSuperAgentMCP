import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fixture} from '../scripts/bench-compact.mjs';
import {resetLinkCache} from '../src/link-cache.js';

const compact = {responseMode: 'compact'};
const stale = {code: 'STALE_LINK_TREE'};

test('角点投影保持坐标空间、顺序、精度与分页，不吞掉冲突参数', () => {
    const {geometry, ids} = fixture();
    Cube.all[0].rotation = [12,23,34];
    for (const space of ['local', 'world', 'both']) {
        const args = {space, pose: 'edit', precision: 9, includeInflate: false, limit: 1};
        const full = geometry({...args, ids});
        const projected = geometry({...args, ...compact, targets: ids, vertexIds: ['v7','v0']});
        assert.equal(projected.nextOffset, 1);
        assert.equal(projected.pose, 'edit');
        assert.equal(projected.space, space);
        assert.equal(projected.includeInflate, false);
        assert.deepEqual(projected.cubes, [{id: ids[0], vertices: [7,0].map(i => {
            const {corner, original, ...point} = full.cubes[0].vertices[i];
            return point;
        })}]);
    }
    for (const patch of [{includeVertices: false}, {includeNormals: true}, {includeFaces: true}, {includeEdges: true},
        {includeUV: true}, {includeParentTransform: true}, {vertexIds: ['v0','v0']}]) {
        assert.throws(() => geometry({ids, vertexIds: ['v0'], ...patch}), {code: 'INVALID_VERTEX_PROJECTION'});
    }
    assert.throws(() => geometry({ids, targets: ids}), {code: 'INVALID_TARGETS'});
    assert.throws(() => geometry({ids, vertexIds: ['v8']}));
});

test('歧义树不发句柄，摘要可追溯并带完整计数', () => {
    const {trace} = fixture();
    for (const cube of Cube.all) Object.assign(cube, {from: [0,0,0], to: [1,1,1], origin: [0,0,0]});
    const tree = trace(compact);
    assert.equal(tree.ready, false);
    assert.equal(tree.linkTreeId, undefined);
    assert.ok(tree.omittedConflicts > 0);
    assert.equal(tree.omittedConflicts + tree.conflicts.length, trace().conflicts.length);
    assert.match(tree.expand, /standard/);
});

test('分叉树压缩预览与标准等价；保留锁、容差和写入保护，提交录制显式树，重试不重复写入', async () => {
    const {trace, rotate, ids, operations} = fixture(9, true);
    const tree = trace({...compact, tolerance: 0.0001});
    const {links} = trace();
    const args = {linkTreeId: tree.linkTreeId, ...compact};
    assert.deepEqual(tree.branches, [{parent: ids[0], children: [ids[1], ids.at(-1)]}]);
    assert.equal(tree.links, undefined);
    for (const patch of [{}, {...args, links}]) assert.throws(() => rotate(patch), {code: 'INVALID_LINK_SOURCE'});
    assert.throws(() => rotate({...args, tolerance: 0.001}), {code: 'LINK_TOLERANCE_MISMATCH'});
    await assert.rejects(rotate({...args, previewOnly: false}), {code: 'PROJECT_GUARD_REQUIRED'});
    const preview = rotate(args);
    const full = rotate({links, tolerance: tree.tolerance});
    assert.equal(preview.tolerance, tree.tolerance);
    assert.deepEqual(preview.movedIds, full.moved.map(item => item.uuid));
    assert.equal(preview.maxVertexError, Math.max(...full.moved.map(item => item.vertexError)));
    assert.equal(preview.maxSeamError, Math.max(...full.seams.flatMap(item => [item.beforeError, item.afterError])));
    assert.equal(Undo.history.length, 0);
    const submit = {...args, projectId: tree.projectId, expectedRevision: tree.revision, previewOnly: false};
    Cube.all[2].locked = true;
    await assert.rejects(rotate(submit), {code: 'TARGET_LOCKED'});
    Cube.all[2].locked = false;
    submit.operationId = 'once';
    const result = await rotate(submit);
    assert.equal(result.operationId, 'once');
    assert.equal(result.previewOnly, false);
    assert.deepEqual(operations[0].links, links);
    assert.equal(operations[0].linkTreeId, undefined);
    assert.throws(() => rotate(args), stale);
    assert.deepEqual(await rotate(submit), result);
    assert.equal(Undo.history.length, 1);
});

test('工程实例、UUID、修订、源几何、UV、父骨骼及显式清理均使句柄失效', () => {
    const {trace, rotate} = fixture();
    const parent = Object.assign(new Group(), {origin: [0,0,0], rotation: [0,0,0], parent: 'root'});
    for (const cube of Cube.all) cube.parent = parent;
    for (const change of [() => { globalThis.Project = {...Project}; }, () => { Project.uuid = 'other'; },
        () => Blockbench.dispatchEvent('undo'), () => Blockbench.dispatchEvent('redo'),
        () => { Cube.all[0].inflate = -0.002; }, () => { Cube.all[1].faces.north.uv[0]++; },
        () => { parent.rotation[0]++; }, resetLinkCache, () => { Cube.all.pop(); }]) {
        const {linkTreeId} = trace(compact);
        assert.ok(linkTreeId);
        change();
        assert.throws(() => rotate({linkTreeId}), stale);
    }
});

test('32 棵 LRU 上限和 10 分钟闲置失效', t => {
    const {trace, rotate} = fixture(3);
    let now = Date.now();
    t.mock.method(Date, 'now', () => now);
    const trees = Array.from({length: 32}, () => trace(compact).linkTreeId);
    now += 599999;
    rotate({linkTreeId: trees[0]});
    trace(compact);
    assert.throws(() => rotate({linkTreeId: trees[1]}), stale);
    rotate({linkTreeId: trees[2]});
    now++;
    assert.throws(() => rotate({linkTreeId: trees[3]}), stale);
    rotate({linkTreeId: trees[0]});
});
