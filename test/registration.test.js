import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import * as THREE from 'three';

test('0.4 MCP 注册、识别共边、预览联动与提交守卫', async t => {
    let plugin;
    const tools = new Map();
    class Cube {
        constructor(uuid, n) {
            if (typeof uuid === 'object') {
                Object.assign(this, { rotation: [0,0,0] }, uuid);
                return;
            }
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
    assert.equal(plugin.version, '0.4.0');
    plugin.onload();
    t.after(() => plugin.onunload());
    MCP_QUEUE[0].setup({ z, registerTool(tool) {
        assert(!tools.has(tool.name));
        tools.set(tool.name, tool);
        return () => tools.delete(tool.name);
    }, createJsonResult: value => value });
    assert.equal(tools.size, 62);
    const { z: v4 } = await import('zod/v4');
    const alternate = new Map();
    MCP_QUEUE[0].setup({ z: v4, registerTool(tool) {
        alternate.set(tool.name, tool);
        return () => alternate.delete(tool.name);
    } });
    assert.equal(alternate.size, 62);
    for (const tool of alternate.values()) assert.equal(v4.toJSONSchema(tool.parameters).type, 'object', tool.name);
    assert.ok(alternate.get('paint_face_grid').parameters.safeParse({target:'a',face:'north',rows:['A'],palette:{A:'#ffc0de'}}).success);
    MCP_QUEUE[0].setup({ z, registerTool(tool) {
        tools.set(tool.name, tool);
        return () => tools.delete(tool.name);
    }, createJsonResult: value => value });
    assert.equal(alternate.size, 0);
    for (const name of ['get_face_grid', 'compare_model_reference', 'get_model_review', 'audit_ysm_rig', 'inspect_gap_candidate']) {
        assert.equal(tools.get(name).annotations.readOnlyHint, true);
    }
    for (const name of ['paint_face_grid', 'shade_model_base', 'generate_ysm_motion', 'create_hollow_shell', 'create_cube_array', 'create_grid_relief']) {
        const tool = tools.get(name);
        assert.equal(tool.annotations.readOnlyHint, false);
        assert.ok(tool.parameters.shape.operationId, name);
    }
    const shell = tools.get('create_hollow_shell');
    const size = { from: [0,0,0], to: [5,5,5], thickness: 1, openFaces: ['north'] };
    const dry = await shell.execute(size);
    assert.equal(dry.previewOnly, true, JSON.stringify(dry));
    assert.equal(dry.count, 5);
    assert.equal((await shell.execute({ ...size, previewOnly: false })).code, 'PROJECT_GUARD_REQUIRED');
    assert.equal((await shell.execute({ ...size, previewOnly: false, projectId: dry.projectId, expectedRevision: dry.revision - 1 })).code, 'REVISION_CONFLICT');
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
