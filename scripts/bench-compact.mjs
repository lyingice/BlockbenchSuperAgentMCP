import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as THREE from 'three';
import {z} from 'zod';
import {geometryTools} from '../src/geometry.js';
import {traceTools} from '../src/trace-links.js';
import {articulationTools} from '../src/articulation.js';
import {installProjectState, projectState} from '../src/transaction.js';
import {createWriteLedger, isModelWrite, protectSchema} from '../src/write-guard.js';

export function fixture(size = 9, fork = false) {
    class Group { static all = []; }
    class Cube { static all = []; }
    const events = new Map();
    const operations = [];
    const uuid = i => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;
    Object.assign(globalThis, {THREE, Group, Cube, Format: {bone_rig: true, rotate_cubes: true, euler_order: 'ZYX'},
        Modes: {selected: {id: 'edit'}}, Project: {uuid: uuid(0), model_3d: new THREE.Object3D()},
        Outliner: {elements: Cube.all}, Blockbench: {
            on: (name, fn) => events.set(name, fn), removeListener: name => events.delete(name),
            dispatchEvent(name, data) {
                if (name === 'ysm_model_operation') operations.push(data.operation);
                events.get(name)?.();
            },
        }, Undo: {
            history: [], index: 0,
            initEdit({elements}) { return this.current_save = elements.map(cube => [cube, structuredClone(cube)]); },
            finishEdit() {
                const entry = {before: this.current_save};
                this.history.push(entry);
                delete this.current_save;
                Blockbench.dispatchEvent('finished_edit');
                return entry;
            },
            undo() {
                for (const [cube, before] of this.history.pop().before) Object.assign(cube, before);
                Blockbench.dispatchEvent('undo');
            },
        }});
    const dispose = installProjectState();
    for (let i = 0; i < size; i++) {
        const x = fork && i === size - 1 ? -1 : i;
        Cube.all.push(Object.assign(new Cube(), {uuid: uuid(i + 1), name: `segment-${i}`, parent: 'root',
            from: [x,x,0], to: [x+1,x+1,1], origin: [x,x,0], rotation: [0,0,0], inflate: -0.001,
            faces: {north: {uv: [1,2,3,4], texture: 't', rotation: 90}}}));
    }
    const ids = Cube.all.map(cube => cube.uuid);
    const ledger = createWriteLedger();
    const samples = [];
    const bytes = value => Buffer.byteLength(JSON.stringify(value));
    function invoke([tool], args) {
        const parsed = protectSchema(z, tool).parse(args);
        const run = () => {
            const result = {...projectState(), ...tool.execute(parsed)};
            if ('elapsedMs' in result) result.elapsedMs = 0;
            samples.push({tool: tool.name, request: bytes({name: tool.name, arguments: args}), response: bytes(result)});
            return result;
        };
        return isModelWrite(tool.name, parsed) ? ledger.execute(tool.name, parsed, run) : run();
    }
    return {ids, samples, operations, dispose,
        geometry: args => invoke(geometryTools(z), args),
        trace: args => invoke(traceTools(z), {root: ids[0], targets: ids, ...args}),
        rotate: args => invoke(articulationTools(z), {hinge: ids[2], angle: 7.5, ...args})};
}

async function measure(size, compact, fork) {
    const {geometry, trace, rotate, ids, samples, dispose} = fixture(size, fork);
    const mode = compact ? {responseMode: 'compact'} : {};
    try {
        if (size === 1) {
            const outer = Object.assign(new Group(), {origin: [3,4,1], rotation: [1,23,45], parent: 'root'});
            Cube.all[0].parent = Object.assign(new Group(), {origin: [1,2,3], rotation: [-8,2,9], parent: outer});
            const result = geometry({ids, pose: 'edit', space: 'world', includeInflate: false,
                ...(compact ? {...mode, vertexIds: ['v0']} : {includeUV: false})});
            return {samples, value: result.cubes[0].vertices[0].world};
        }
        const initial = JSON.stringify(Cube.all);
        const tree = trace(mode);
        assert.equal(tree.ready, true);
        const args = compact ? {...mode, linkTreeId: tree.linkTreeId} : {links: tree.links};
        const preview = rotate(args);
        const result = await rotate({...args, projectId: preview.projectId, expectedRevision: preview.revision,
            previewOnly: false, operationId: 'synthetic'});
        const moving = ids.slice(2, fork ? -1 : undefined);
        for (const report of [preview, result]) {
            assert.deepEqual(report.movedIds ?? report.moved.map(item => item.uuid), moving);
            assert.ok((report.maxSeamError ?? Math.max(...report.seams.map(item => item.afterError))) <= 1e-5);
        }
        assert.equal(Undo.history.length, 1);
        const value = JSON.stringify(Cube.all);
        const before = JSON.parse(initial);
        JSON.parse(value).forEach((cube, i) => {
            assert.deepEqual(cube.faces, before[i].faces);
            if (!moving.includes(cube.uuid)) assert.deepEqual(cube, before[i]);
        });
        Undo.undo();
        assert.equal(JSON.stringify(Cube.all), initial);
        return {samples, value};
    } finally { dispose(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    console.log('Synthetic UTF-8 JSON bytes only; standard vs compact, elapsedMs=0. No transport, images, tokens or billing.');
    const total = samples => samples.reduce((sum, row) => sum + row.request + row.response, 0);
    for (const size of [1, 9, 32, 64]) {
        for (const fork of size === 1 ? [false] : [false, true]) {
            const standard = await measure(size, false, fork);
            const compact = await measure(size, true, fork);
            assert.deepEqual(standard.value, compact.value);
            console.log(JSON.stringify({size, fork, standard: standard.samples, compact: compact.samples,
                standardBytes: total(standard.samples), compactBytes: total(compact.samples)}));
        }
    }
}
