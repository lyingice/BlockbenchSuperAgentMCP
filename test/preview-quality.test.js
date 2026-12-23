import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import test from 'node:test';
import { build } from 'esbuild';
import * as THREE from 'three';
import { z } from 'zod';
import { previewTools } from '../src/preview.js';
import { relationshipTools } from '../src/relationships.js';
import { installProjectState } from '../src/transaction.js';

function fixture(three, schema, previews, relationships, trackProject) {
    const handlers = new Map();
    globalThis.THREE = three;
    globalThis.Project = { uuid: 'artist-project', view_mode: 'textured', texture_width: 16, texture_height: 16 };
    globalThis.Modes = { selected: { id: 'edit' } };
    globalThis.Format = { rotate_cubes: true, bone_rig: true };
    globalThis.Blockbench = {
        on: (event, handler) => handlers.set(event, handler),
        removeListener: event => handlers.delete(event),
    };
    globalThis.Group = class Group { static all = []; static multi_selected = []; };
    globalThis.Cube = class Cube { static all = []; static selected = []; };
    const stop = trackProject();
    return {
        stop,
        edit: () => handlers.get('finished_edit')(),
        cube(uuid, from, to, fields = {}) {
            const cube = Object.assign(new Cube(), { uuid, name: uuid, from, to, origin: [0, 0, 0],
                rotation: [0, 0, 0], visibility: true, parent: 'root' }, fields);
            Cube.all.push(cube);
            return cube;
        },
        run(toolName, args, context) {
            const tool = [...previews(schema), ...relationships(schema)].find(tool => tool.name === toolName);
            const result = tool.execute(tool.parameters.parse(args), context);
            if (!result.content) return result;
            return { ...JSON.parse(result.content[0].text), imageCount: result.content.length - 1 };
        },
    };
}

test('检查条目归因、分页、工程身份和过期 revision', () => {
    const { cube, run, edit, stop } = fixture(THREE, z, previewTools, relationshipTools, installProjectState);
    try {
        const first = cube('left', [-1, -1, 0], [-0.05, 1, 0.5]);
        const right = cube('right', [0.05, -1, 0], [1, 1, 0.5]);
        const firstPage = run('inspect_gaps', { views: ['front'], limit: 1 });
        const gap = firstPage.issues[0];
        assert.equal(gap.type, 'gap');
        assert.match(gap.issueId, /^issue-/);
        assert.deepEqual(gap.attribution.primaryCubeIds, [first.uuid, right.uuid]);
        assert.deepEqual(gap.attribution.features.map(item => item.face), ['east', 'west']);
        const next = run('inspect_gaps', { views: ['front'], limit: 1, offset: firstPage.nextOffset });
        assert.notEqual(next.issues[0].issueId, gap.issueId);
        const project = Project;
        globalThis.Project = { ...project };
        assert.throws(() => run('preview_issue', { issueId: gap.issueId }), { code: 'ISSUE_NOT_FOUND' });
        globalThis.Project = project;
        const savedX = right.to[0];
        right.to[0] -= 0.01;
        assert.throws(() => run('preview_issue', { issueId: gap.issueId }), { code: 'ISSUE_STALE' });
        right.to[0] = savedX;
        edit();
        assert.throws(() => run('preview_issue', { issueId: gap.issueId }), { code: 'ISSUE_STALE' });
        assert.throws(() => run('pick_geometry_from_preview', { previewId: 'external.png', view: 'front', pixel: [0, 0] }),
            { code: 'PREVIEW_NOT_FOUND' });
    } finally {
        stop();
    }
});

test('有宿主 signal 时，取消与同步扫描使用相同的检查入口', async () => {
    const { cube, run, stop } = fixture(THREE, z, previewTools, relationshipTools, installProjectState);
    try {
        cube('first', [0, 0, 0], [1, 1, 1]);
        cube('second', [1.1, 0, 0], [2, 1, 1]);
        const controller = new AbortController();
        const checked = await run('inspect_gaps', { views: ['front'] }, { signal: controller.signal });
        assert.equal(checked.issues[0].type, 'gap');
        controller.abort();
        assert.throws(() => run('inspect_gaps', {}, { signal: controller.signal }), { code: 'INSPECTION_CANCELLED' });
    } finally {
        stop();
    }
});

function verifyWebGL(makeFixture, previews, relationships, trackProject, reset, render) {
    function assert(value, message) {
        if (!value) throw new Error(message);
    }
    const { cube, run, edit, stop } = makeFixture(THREE, zod.z, previews, relationships, trackProject);
    const pick = (preview, pixel, options = {}) => run('pick_geometry_from_preview', { previewId: preview.previewId, view: 'front', pixel, ...options });
    const pixels = (preview, id, phase = 'current', view = 'front') => preview.objectVisibility.frames.find(frame => frame.phase === phase && frame.view === view)
        .cubes.find(item => item.cubeId === id);
    const checkCode = (action, code) => {
        try { action(); } catch (error) { assert(error.code === code, `${code} expected, received ${error.stack}`); return; }
        throw new Error(`Expected ${code}`);
    };
    try {
        assert(THREE.REVISION === '129', `Unexpected Three revision ${THREE.REVISION}`);
        const bone = Object.assign(new Group(), { uuid: 'bone', name: 'Skirt', origin: [0, 0, 0], parent: 'root' });
        Group.all.push(bone);
        const front = cube('front', [-1, -1, -1], [1, 1, -0.8], { parent: bone });
        const rear = cube('rear', [-1, -1, 0.4], [1, 1, 1]);
        const internal = cube('internal', [0.2, -0.3, 0.1], [0.4, 0.3, 0.2]);
        const outer = cube('opaque-cover', [0.1, -0.5, -0.1], [0.5, 0.5, 0.32]);
        const texture = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 255, 0, 0, 255]), 2, 1);
        texture.magFilter = texture.minFilter = THREE.NearestFilter;
        texture.needsUpdate = true;
        const material = new THREE.ShaderMaterial({ uniforms: { map: { value: texture } }, transparent: true, side: THREE.FrontSide,
            vertexShader: 'varying vec2 tex; void main() { tex = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader: 'uniform sampler2D map; varying vec2 tex; void main() { vec4 color = texture2D(map, tex); if (color.a == 0.0) discard; gl_FragColor = color; }' });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 0.2).translate(0, 0, -0.9), material);
        front.mesh = mesh;
        const fixtureArgs = { targets: [front.uuid, rear.uuid, internal.uuid, outer.uuid], views: ['front', 'right'],
            width: 128, height: 128, padding: 0.1, captureBefore: true, occlusionTargets: [rear.uuid, internal.uuid], transparent: true };
        const before = run('preview_component', fixtureArgs);
        assert(before.previewId && before.beforeId && before.montageCells.length === 2, 'Missing preview registration or montage coordinates');
        const pickLeft = pick(before, [32, 64]);
        const pickRight = pick(before, [96, 40]);
        assert(new Set([pickLeft.cubeId, pickRight.cubeId]).size === 2 && [pickLeft, pickRight].every(hit => ['front', 'rear'].includes(hit.cubeId)),
            `Texture alpha or depth did not affect Object ID: ${JSON.stringify([pickLeft, pickRight])}`);
        const frontHit = pickLeft.cubeId === front.uuid ? pickLeft : pickRight;
        assert(frontHit.boneName === 'Skirt' && frontHit.face === 'north' && Math.abs(frontHit.worldPosition[2] + 1) < 1e-6 &&
            frontHit.nearestVertex && frontHit.nearestEdge, `Incorrect face hit: ${JSON.stringify(frontHit)}`);
        assert(frontHit.worldPosition[1] >= 0, 'Pixel coordinates must use the image top left');
        const rearArea = pixels(before, rear.uuid);
        assert(rearArea.visiblePixels > 0 && rearArea.visiblePixels < rearArea.projectedPixels &&
            rearArea.occludedBy.some(hit => hit.cubeId === front.uuid && hit.pixels > 0), `No real occluder: ${JSON.stringify(rearArea)}`);
        assert(pixels(before, internal.uuid).visiblePixels === 0 && pixels(before, internal.uuid).projectedPixels > 0, 'Interior cube visible');
        const [left, top] = pixels(before, front.uuid).bounds;
        const neighboring = pick(before, [left, top - 2], { radius: 4 });
        assert(neighboring.status === 'hit' && !neighboring.exactPixel && neighboring.hitPixel[1] >= top, 'Radius did not find a nearby rendered pixel');
        assert(pick(before, [0, 0]).status === 'background', 'Background must yield no hit');
        checkCode(() => pick(before, [128, 0]), 'PREVIEW_PIXEL_OUT_OF_BOUNDS');

        const initialTextureVersion = texture.version;
        internal.to[0] += 0.04;
        rear.to[0] += 0.1;
        edit();
        const after = run('preview_compare', { beforeId: before.beforeId, expectedChangedCubeIds: [internal.uuid] });
        assert(after.previewId && after.changedCubes.some(change => change.cubeId === internal.uuid && change.geometryChanged) &&
            after.unexpectedChangedOriginalCubeIds.includes(rear.uuid), 'Original geometry changes were not identified');
        assert(after.impact.unobservedChangedCubeIds.includes(internal.uuid) && after.impact.fullyOccludedChangedCubeIds.includes(internal.uuid),
            `Missing hidden change evidence: ${JSON.stringify(after.impact)}`);
        const historicalHit = pick(after, frontHit.pixel, { phase: 'before' });
        assert(historicalHit.capturedRevision === frontHit.capturedRevision && historicalHit.currentRevision !== historicalHit.capturedRevision,
            'The before image must retain its capture revision');
        assert(texture.version === initialTextureVersion && front.mesh.material === material && !mesh.geometry.getAttribute('ysmPreviewFace'),
            'Production mesh or material was modified');
        Cube.all.splice(Cube.all.indexOf(internal), 1);
        edit();
        const deleted = run('preview_compare', { beforeId: before.beforeId, expectedChangedCubeIds: [internal.uuid] });
        assert(deleted.changedCubes.some(change => change.cubeId === internal.uuid && change.type === 'removed') &&
            deleted.impact.fullyOccludedChangedCubeIds.includes(internal.uuid), 'A removed occlusion target must retain its baseline evidence');

        Cube.all.length = 0;
        const leftCube = cube('left', [-1, -1, 0], [-0.04, 1, 1]);
        const rightCube = cube('right', [0.04, -1, 0], [1, 1, 1]);
        cube('neighbor', [0.12, -0.2, 0.54], [0.2, 0.2, 0.7]);
        const compared = run('preview_compare', { targets: [leftCube.uuid, rightCube.uuid], views: ['front'],
            width: 128, height: 128, gapProbePixels: 8, candidates: [{ spec: { from: [-0.04, -1, 0], to: [0.04, 1, 1], uuid: 'fill' } }] });
        const impact = compared.impact.views[0];
        assert(impact.gaps.before.pixels > 0 && impact.gaps.filled.pixels === impact.gaps.before.pixels && impact.gaps.remaining.pixels === 0,
            `Gap change missing: ${JSON.stringify(impact.gaps)}`);
        assert(impact.exposedByCube.some(region => region.cubeId === 'fill' && region.pixels > 0), 'Missing new exposed area');
        const split = run('preview_compare', { targets: [leftCube.uuid, rightCube.uuid], views: ['front'],
            width: 128, height: 128, replacements: [{ cube: leftCube.uuid, spec: { to: [-0.08, 1, 1] } }] });
        assert(split.impact.views[0].gaps.newlyUncovered.pixels > 0, 'Newly uncovered seam pixels were not detected');
        const detail = run('preview_component', { targets: [leftCube.uuid, rightCube.uuid], views: ['front'], width: 64, height: 64,
            layout: 'single', objectIds: false });
        assert(!detail.previewId, 'Object ID opt-out must be respected');
        const fitted = render([leftCube], { views: ['front'], width: 64, height: 64 }, { framingOnly: true });
        const cells = render([leftCube], { views: ['front'], framing: fitted.framing }, { captureCells: true });
        assert(cells.cells[0].canvas.width === 64 && cells.cells[0].view === 'front', 'Gap composition cannot access preview cells');

        const checked = run('inspect_gaps', { ids: [leftCube.uuid, rightCube.uuid], views: ['front'], visualize: true });
        assert(!checked.previewWarning && checked.preview.previewId, `Inspection did not render Object ID evidence: ${JSON.stringify(checked.previewWarning)}`);
        const gap = checked.issues.find(issue => issue.type === 'gap');
        assert(gap?.pixelEvidence.views[0].status === 'background_between_source_pixels', `Gap attribution missing: ${JSON.stringify(gap)}`);
        const close = run('preview_issue', { issueId: gap.issueId, width: 128, height: 128, includeSingles: true });
        assert(close.views.length === 4 && close.views.includes('iso_bottom_left') && close.imageCount === 5 && close.translucentCubeIds.includes('neighbor') &&
            close.highlightedCubeIds.includes('left') && close.issue.issueId === gap.issueId, `Issue close-up incomplete: ${JSON.stringify(close)}`);
        assert(close.framing.cameras.every(camera => camera.target.every((coordinate, axis) =>
            Math.abs(coordinate - gap.worldPosition[axis]) < 1e-8)), 'Issue close-up was framed around the component instead of the issue');

        Cube.all.length = 0;
        const body = cube('body', [-1, -1, 0], [1, 1, 1]);
        const burr = cube('burr', [0.95, -0.015, 0.2], [1.32, 0.015, 0.5]);
        const movedBurr = run('preview_compare', { targets: [body.uuid, burr.uuid], view: 'front', width: 128, height: 128,
            replacements: [{ cube: burr.uuid, spec: { from: [-1.32, -0.015, 0.2], to: [-0.95, 0.015, 0.5] } }] });
        const outline = movedBurr.impact.views[0];
        assert(outline.thinContourRemoved.some(region => region.cubeId === burr.uuid && region.pixels > 0) &&
            outline.thinContourAdded.some(region => region.cubeId === burr.uuid && region.pixels > 0), `Thin contour was not attributed: ${JSON.stringify(outline)}`);
        const perspective = run('preview_component', { targets: [body.uuid], view: 'front', width: 80, height: 100,
            projection: 'perspective', layout: 'single' });
        const bodyHit = pick(perspective, [40, 30]);
        assert(bodyHit.cubeId === body.uuid && bodyHit.face === 'north' && Math.abs(bodyHit.worldPosition[2]) < 1e-6 &&
            bodyHit.worldPosition[1] > 0, 'Perspective hit did not use saved camera and viewport');

        const project = Project;
        globalThis.Project = { ...project };
        checkCode(() => pick(before, [32, 64]), 'PREVIEW_NOT_FOUND');
        globalThis.Project = project;
        reset();
        checkCode(() => pick(before, [32, 64]), 'PREVIEW_NOT_FOUND');
    } finally {
        stop();
        reset();
    }
}

const { YSM_PREVIEW_CHROME: chrome, YSM_PREVIEW_THREE_R129: threeR129 } = process.env;
test('Three r129 离屏 WebGL 验证贴图透明、拾取、遮挡、前后缝隙及异常特写', {
    skip: !chrome || !threeR129 ? 'Set YSM_PREVIEW_CHROME and YSM_PREVIEW_THREE_R129 to run the isolated browser test' : false,
    timeout: 45_000,
}, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'ysm-preview-test-'));
    try {
        const threeSource = await readFile(threeR129, 'utf8');
        const root = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
        const script = await build({ stdin: { resolveDir: root, sourcefile: 'verify-preview.js', contents: `
            import * as zod from 'zod';
            import {previewTools, resetPreviews, renderComponent} from './src/preview.js';
            import {relationshipTools} from './src/relationships.js';
            import {installProjectState} from './src/transaction.js';
            import {articulationTools} from './src/articulation.js';
            import {gapTools} from './src/gap.js';
            import {referenceTools, resetReferences} from './src/reference.js';
            import {facePaintTools} from './src/face-paint.js';
            import {reviewTools, resetReviews} from './src/review.js';
            (async () => {
            try {
                const setup = (${fixture.toString()})(THREE, zod.z, articulationTools, gapTools, installProjectState);
                globalThis.Texture = {all: []};
                const a = setup.cube('a', [0,0,0], [2,4,.5], {faces: {}});
                const b = setup.cube('b', [2,4,0], [4,8,.5], {faces: {}});
                const rotated = setup.run('rotate_linked_cubes', {links: [{parent:'a', child:'b', parentEdge:'e11', childEdge:'e8'}],
                    angle: 15, hinge: 'b', visualize:true});
                if (!rotated.previewOnly || rotated.imageCount !== 1 || b.rotation[2]) throw Error('Linked preview failed');
                b.from = [3,0,0]; b.to = [5,4,.5];
                const fold = setup.run('fit_gap_cube', {sources:['a','b'], mode:'single', intent:'raised_pleat', uvMode:'none',
                    candidateCount:3, views:['front','iso_front_right'], visualize:true});
                if (fold.imageCount !== 2 || fold.candidates.length !== 3 || Cube.all.length !== 2) throw Error('Fold preview failed');
                const detail = setup.run('inspect_gap_candidate', {candidateId: fold.candidates[1].candidateId});
                if (detail.imageCount !== 2 || JSON.stringify(detail.framing) !== JSON.stringify(fold.preview.framing)) throw Error('Candidate framing changed');
                const [load, compare, clear] = referenceTools(zod.z);
                const dataUrl = renderComponent([a,b], { view: 'front', layout: 'single', transparent: true,
                    contextMode: 'isolate', width: 128, height: 128 }, {captureCells:true}).cells[0].canvas.toDataURL();
                const {referenceId} = await load.execute(load.parameters.parse({dataUrl}));
                function match(targets) {
                    const result = compare.execute(compare.parameters.parse({referenceId, view:'front', targets, size:128}));
                    if (!result.content[1].data.startsWith('iVBOR')) throw Error('Missing PNG heatmap');
                    return JSON.parse(result.content[0].text);
                }
                const same = match(['a','b']);
                const partial = match(['a']);
                if (same.iou !== 1 || partial.iou >= 1 || !partial.missingPixels) throw Error('Mismatch: '+JSON.stringify([same,partial]));
                if (!clear.execute({referenceId}).cleared) throw Error('Reference not cleared');
                resetReferences();
                globalThis.Dialog = class {
                    show() { this.object = document.createElement('div'); this.object.innerHTML = '<div class="dialog_content"></div>'; document.body.append(this.object); }
                    hide() { this.object.remove(); }
                };
                const [review, readReview] = reviewTools(zod.z);
                const card = review.execute({targets:['a','b'], title:'A < B', question:'Review?'});
                await document.querySelector('.dialog_content img').decode();
                document.querySelector('.dialog_content button:last-child').click();
                if (readReview.execute({id:card.id}).status !== 'pending') throw Error('Synthetic approval accepted');
                resetReviews();
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = 8;
                const texture = {canvas, width:8, height:8, uuid:'atlas', source:canvas.toDataURL(),
                    getUVWidth: () => 8, getUVHeight: () => 8, updateSource() { throw Error('Unexpected texture change'); }};
                Texture.all = [texture];
                a.faces.north = {uv:[1,1,3,4],rotation:90,texture:'atlas',getTexture:()=>texture};
                const [,draw] = facePaintTools(zod.z);
                const painted = draw.execute(draw.parameters.parse({target:'a',face:'north',visualize:true,rows:['A..','..A'],palette:{A:'#ffc0de'}}));
                if (painted.content.length !== 3 || canvas.toDataURL() !== texture.source) throw Error('Paint preview mutated atlas');
                const after = new Image();
                after.src = 'data:image/png;base64,' + painted.content[2].data;
                await after.decode();
                const sample = document.createElement('canvas').getContext('2d');
                sample.drawImage(after,0,0);
                const pixels = sample.getImageData(0,0,3,2).data;
                if (after.width !== 3 || after.height !== 2 || pixels[1] !== 192 || pixels[7] || pixels[23] !== 255) throw Error('Paint orientation failed');
                setup.stop();
                resetPreviews();
                (${verifyWebGL.toString()})(${fixture.toString()}, previewTools, relationshipTools, installProjectState, resetPreviews, renderComponent);
                document.querySelector('main').textContent = 'PASS';
            } catch (error) {
                document.querySelector('main').textContent = error.stack;
            }
            })();
        ` }, bundle: true, write: false, format: 'iife', platform: 'browser', target: 'chrome120' });
        const html = join(directory, 'test.html');
        await writeFile(html, '<!DOCTYPE html><meta charset="utf-8"><main>NOT RUN</main><script src="three.js"></script><script src="test.js"></script>');
        await writeFile(join(directory, 'three.js'), threeSource);
        await writeFile(join(directory, 'test.js'), script.outputFiles[0].text);
        const { stdout } = await promisify(execFile)(chrome, ['--headless', '--disable-background-networking', '--no-first-run',
            '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--user-data-dir=${join(directory, 'profile')}`, '--virtual-time-budget=5000', '--dump-dom',
            pathToFileURL(html).href], { timeout: 30_000, maxBuffer: 1024 * 1024 });
        assert.match(stdout, /<main>PASS<\/main>/);
    } finally {
        await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
});
