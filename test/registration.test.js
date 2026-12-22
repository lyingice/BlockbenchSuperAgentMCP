import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import * as THREE from 'three';

test('0.3 MCP 注册、识别共边、预览联动与提交守卫', async t => {
    let plugin;
    const tools = new Map();
    class Cube {
        constructor(uuid, n) {
            Object.assign(this, { uuid, name: uuid, from: [n,n,0], to: [n+1,n+1,1], rotation: [0,0,0], origin: [n,n,0], parent: 'root', faces: {} });
        }
    }
    Cube.all = [new Cube('root-piece', 0), new Cube('tip', 1)];
    Object.assign(globalThis, {
        BBPlugin: { register(id, info) { plugin = info; } }, Blockbench: { on() {}, removeListener() {} },
        Action: class { delete() {} }, MenuBar: { addAction() {} }, THREE, Cube, Group: class { static all = []; },
        Project: { uuid: 'preview-project', model_3d: new THREE.Group() }, Modes: { selected: { id: 'edit' } },
        Format: { id: 'free', bone_rig: true, rotate_cubes: true, euler_order: 'ZYX' },
    });
    await import('../src/plugin.js');
    assert.equal(plugin.version, '0.3.0');
    plugin.onload();
    t.after(() => plugin.onunload());
    MCP_QUEUE[0].setup({ z, registerTool(tool) {
        assert(!tools.has(tool.name));
        tools.set(tool.name, tool);
        return () => tools.delete(tool.name);
    }, createJsonResult: value => value });
    assert.equal(tools.size, 48);
    const trace = tools.get('trace_cube_links');
    const rotate = tools.get('rotate_linked_cubes');
    assert.equal(trace.annotations.readOnlyHint, true);
    assert.equal(rotate.annotations.readOnlyHint, false);
    const { links, projectId, revision } = await trace.execute({ root: 'root-piece', targets: ['root-piece', 'tip'] });
    const args = { links, hinge: 'tip', angle: 7.5, visualize: false };
    const preview = await rotate.execute(args);
    assert.equal(preview.previewOnly, true, JSON.stringify(preview));
    assert.deepEqual(Cube.all[1].rotation, [0,0,0]);
    const write = { ...args, previewOnly: false };
    assert.equal((await rotate.execute(write)).code, 'PROJECT_GUARD_REQUIRED');
    assert.equal((await rotate.execute({ ...write, projectId, expectedRevision: revision - 1 })).code, 'REVISION_CONFLICT');
    assert.equal((await rotate.execute({ ...write, projectId: 'other', expectedRevision: revision })).code, 'PROJECT_CHANGED');
});
