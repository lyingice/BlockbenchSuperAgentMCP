import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import * as THREE from 'three';
import { z } from 'zod';
import { traceTools } from '../src/trace-links.js';

class Box {
    constructor(uuid, x, y, angle = 0) {
        Object.assign(this, { uuid, name: uuid + '-name', from: [x,y,0], to: [x+1,y+1,1], origin: [x,y,0], rotation: [0,0,angle] });
    }
}
const [tool] = traceTools(z);
function trace(root = 'a', targets = Box.all.map(box => box.uuid)) {
    return tool.execute(tool.parameters.parse({ root, targets }));
}
beforeEach(() => {
    Object.assign(globalThis, { THREE, Cube: Box, Group: class {}, Format: { bone_rig: true, rotate_cubes: true, euler_order: 'ZYX' },
        Project: { model_3d: new THREE.Group() }, Modes: { animate: false } });
    Box.all = [new Box('b',1,1,17), new Box('a',0,0), new Box('c',-1,-1)];
});

test('从指定根向两个分支追踪旋转共边，忽略消闪收缩并支持反向边', () => {
    Box.all[0].inflate = -.001;
    Box.all[2].from[2] = 1;
    Box.all[2].to[2] = 0;
    assert.deepEqual(trace('a-name').links, [
        { parent: 'a', child: 'b', parentEdge: 'e11', childEdge: 'e8' },
        { parent: 'a', child: 'c', parentEdge: 'e8', childEdge: 'e11' },
    ]);
    assert.deepEqual(trace('c').links.map(link => link.child), ['a','b']);
});
test('多边、单点、环和重复目标不能生成可直接应用的树', () => {
    Box.all.push(new Box('d',0,1));
    assert.equal(trace().conflicts[0].type, 'multiple_edges');
    Box.all.pop();
    Box.all[2].from[2] = 1;
    Box.all[2].to[2] = 2;
    assert.deepEqual(trace().unreachable, ['c']);
    assert.deepEqual(trace().links, []);
    Box.all[2] = new Box('c',1,1,65);
    assert.equal(trace().conflicts[0].type, 'cycle');
    assert.throws(() => trace('a', ['a','a-name']), { code: 'INVALID_LINK_SELECTION' });
});
