import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import * as THREE from 'three';
import {z} from 'zod';
import {gapTools, prepareGapCandidate, resetGapCandidates} from '../src/gap.js';

class Cube {
    static all = [];
}

class Group {
    static all = [];
}

const asset = new URL('../examples/tideglass-skirt.bbmodel', import.meta.url);

function loadProject(model) {
    const byId = new Map(model.elements.map(element => [element.uuid, element]));
    function loadNodes(refs, parent) {
        return refs.map(ref => {
            if (typeof ref === 'string') {
                const element = byId.get(ref);
                assert.equal(element?.type, 'cube', `Invalid cube reference ${ref}`);
                byId.delete(ref);
                const faces = Object.fromEntries(Object.entries(element.faces).map(([side, face]) => {
                    const texture = model.textures[face.texture];
                    assert.ok(texture, `Missing texture for ${element.name}/${side}`);
                    return [side, {...face, texture: texture.uuid}];
                }));
                const cube = Object.assign(new Cube(), {...element, faces, parent});
                Cube.all.push(cube);
                return cube;
            }
            const group = Object.assign(new Group(), {...ref, parent});
            Group.all.push(group);
            group.children = loadNodes(ref.children, group);
            return group;
        });
    }
    loadNodes(model.outliner, 'root');
    assert.equal(byId.size, 0);
}

const geometrySnapshot = () => Cube.all.map(({uuid, from, to, origin, rotation, faces}) =>
    structuredClone({uuid, from, to, origin, rotation, faces}));

test('公开裙摆样件以默认 0.02 上限拟合并应用补块', context => {
    const bytes = readFileSync(asset);
    const model = JSON.parse(bytes);
    Object.assign(globalThis, {
        THREE, Cube, Group, Texture: {all: model.textures},
        Format: {id: 'free', centered_grid: true, bone_rig: true, rotate_cubes: true, euler_order: 'ZYX'},
        Modes: {selected: {id: 'edit'}},
        Project: {uuid: 'public-tideglass-skirt', texture_width: model.resolution.width, texture_height: model.resolution.height},
    });
    context.after(resetGapCandidates);
    loadProject(model);
    const before = geometrySnapshot();
    const tool = gapTools(z).find(item => item.name === 'fit_gap_cube');
    for (const intent of ['raised_pleat', 'inset_join']) {
        const preview = tool.execute(tool.parameters.parse({
            sources: ['FrontPleat', 'CornerPleat'], intent, offsetRange: [0.02, 0.10], maxExternalProtrusion: 0.11,
            mode: 'single', uvMode: 'share', previewOnly: true, visualize: false, candidateCount: 3,
        }));
        assert.equal(preview.status, 'candidates_ready', JSON.stringify(preview.closestCandidate?.blockers));
        const compact = tool.execute(tool.parameters.parse({
            sources: ['FrontPleat', 'CornerPleat'], intent, offsetRange: [0.02, 0.10], maxExternalProtrusion: 0.11,
            mode: 'single', uvMode: 'share', previewOnly: true, responseMode: 'compact', candidateCount: 3,
        }));
        assert.ok(!compact.content && !compact.warnings?.some(w => w.includes('预览图不可用')));
        const inspect = gapTools(z).find(t => t.name === 'inspect_gap_candidate');
        for (const [i, row] of compact.candidates.entries()) {
            assert.equal(row.specs, undefined);
            assert.equal(row.visibleGapArea, preview.candidates[i].visibleGapArea);
            assert.deepEqual(row.unresolvedIssues, preview.candidates[i].unresolvedIssues);
            const args = {candidateId: row.candidateId, visualize: false};
            const detail = inspect.execute(args);
            assert.deepEqual(detail.candidate.specs, preview.candidates[i].specs);
            assert.equal(detail.candidate.candidateId, row.candidateId);
            const source = Cube.all[0];
            const original = source.to[0];
            source.to[0] += 0.1;
            assert.throws(() => inspect.execute(args), {code: 'CANDIDATE_STALE'});
            source.to[0] = original;
        }
        const size = data => Buffer.byteLength(JSON.stringify(data));
        assert.equal(compact.candidates.length, 3);
        assert.ok(size(compact) < size(preview));
        context.diagnostic(`JSON bytes ${size(preview)} -> ${size(compact)}`);
        const offsets = preview.candidates.map(c => c.actualOffset);
        context.diagnostic(`${intent}: ${JSON.stringify(offsets)}`);
        assert.deepEqual([...new Set(offsets.map(Math.abs))].sort((a, b) => a - b), [0.02, 0.06, 0.10]);
        for (const candidate of preview.candidates) {
            assert.equal(candidate.actualOffset > 0, intent === 'raised_pleat');
            assert.ok(candidate.eligible && candidate.maxExternalProtrusion <= 0.11);
            assert.equal(candidate.evidence.maxNeighborPenetration, 0);
        }
        assert.deepEqual(geometrySnapshot(), before);
    }
    const result = tool.execute(tool.parameters.parse({
        sources: ['FrontPleat', 'CornerPleat'],
        mode: 'single', uvMode: 'share', previewOnly: true, visualize: false,
        candidateCount: 1, views: ['front', 'iso_front_right', 'custom'], name: 'Seam Inlay',
    }));

    assert.equal(result.status, 'candidates_ready', JSON.stringify(result.closestCandidate?.blockers));
    assert.equal(result.constraints.maxExternalProtrusion, 0.02);
    assert.equal(result.applied, false);
    assert.deepEqual(geometrySnapshot(), before);
    const [candidate] = result.candidates;
    assert.ok(candidate.candidateId && candidate.hardConstraintsSatisfied);
    assert.ok(candidate.maxExternalProtrusion <= 0.02);
    assert.ok(candidate.gapCoverage >= result.constraints.minGapCoverage);
    assert.equal(candidate.visibleGapArea, 0);
    assert.equal(candidate.visibleOverlapArea, 0);

    const plan = prepareGapCandidate({candidateId: candidate.candidateId, projectId: result.projectId, expectedRevision: result.revision});
    const applied = plan.apply({
        createCube(spec, parent) {
            const cube = Object.assign(new Cube(), {...spec, parent, uuid: 'test-seam-inlay'});
            Cube.all.push(cube);
            parent.children.push(cube);
            return cube;
        },
        afterCommit: callback => callback(),
    });
    const added = Cube.all.at(-1);
    assert.equal(applied.applied, true);
    assert.equal(applied.added.length, 1);
    assert.equal(applied.uvMode, 'share');
    assert.deepEqual(applied.resized, []);
    assert.equal(added.parent.name, 'Front Pleats');
    assert.equal(added.faces.north.texture, model.textures[0].uuid);
    assert.deepEqual(geometrySnapshot().slice(0, -1), before);
    assert.deepEqual(readFileSync(asset), bytes);
    context.diagnostic(JSON.stringify({
        status: result.status, examinedCount: result.examinedCount, strategy: candidate.strategy,
        maxExternalProtrusion: candidate.maxExternalProtrusion, gapCoverage: candidate.gapCoverage,
        volumetricGapCoverage: candidate.evidence.volumetricGapCoverage, visibleGapArea: candidate.visibleGapArea,
        visibleOverlapArea: candidate.visibleOverlapArea, maxNeighborPenetration: candidate.evidence.maxNeighborPenetration,
    }));
});
