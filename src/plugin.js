import { z as nativeZod } from 'zod';
import { batchTools } from './batch.js';
import { gapTools, prepareGapCandidate, resetGapCandidates } from './gap.js';
import { geometryTools, modelError } from './geometry.js';
import { cancelAllInspections, inspectionControlTools, inspectionSchema, runInspection } from './inspection-control.js';
import { knowledgeTools } from './knowledge.js';
import { modelingPreparers, modelingTools } from './modeling.js';
import { previewTools, resetPreviews } from './preview.js';
import { ensureRecordingStorage, installRecording, recordingTools, showRecordingPanel } from './recording.js';
import { relationshipTools } from './relationships.js';
import { checkProject, installProjectState, projectState, stateTools } from './transaction.js';
import { prepareUvAssignment, uvTools } from './uv.js';
import { createWriteLedger, isModelWrite, protectSchema } from './write-guard.js';
import { articulationTools } from './articulation.js';
import { traceTools } from './trace-links.js';

import { facePaintTools } from './face-paint.js';
import { referenceTools, resetReferences } from './reference.js';
import { reviewTools, resetReviews } from './review.js';
import { resetLinkCache } from './link-cache.js';
import { rigTools } from './rig.js';
import { formTools } from './forms.js';

const ID = 'ysm_modeling';
const VERSION = '0.4.0';
const ledger = createWriteLedger();
let registrationError;
let lastToolError;
const offlineTools = new Set(['get_model_review', 'ysm_modeling_status', 'get_model_project_state', 'modeling_record_get', 'modeling_record_list', 'modeling_record_export', 'modeling_record_replay']);
const readOnlyTools = new Set([
    'get_face_grid', 'compare_model_reference', 'get_model_review', 'audit_ysm_rig', 'inspect_gap_candidate',
    'ysm_modeling_status', 'get_model_operation_status', 'pick_geometry_from_preview', 'preview_issue', 'analyze_uv_style',
    'trace_cube_links', 'get_model_project_state', 'get_cube_geometry', 'inspect_cube_relationships', 'visualize_geometry',
    'preview_component', 'preview_compare', 'inspect_silhouette', 'inspect_intersections', 'inspect_z_fighting', 'inspect_gaps',
    'analyze_uv_density', 'inspect_uv_quality', 'modeling_record_list', 'modeling_record_get', 'knowledge_search', 'knowledge_get', 'knowledge_preview',
]);
let bridgeEntry;
let cleanups = [];
let disposers = [];
let dialog;
let actions = [];

function pluginStatus() {
    const mcp = globalThis.MCP;
    const names = mcp?.listTools?.().filter(tool => tool.plugin === ID).map(tool => tool.name).sort() || [];
    let storagePermission = false;
    const warnings = [];
    try { ensureRecordingStorage(); storagePermission = true; } catch (error) { warnings.push(error.message); }
    if (registrationError) warnings.push(registrationError);
    if (!names.length) warnings.push('请检查 Blockbench MCP Server 状态并刷新客户端工具列表。');
    const state = projectState();
    return { pluginId: ID, pluginVersion: VERSION, blockbenchVersion: Blockbench.version,
        mcpServerVersion: mcp?.version ?? null, registeredToolCount: names.length, registeredTools: names,
        queueState: names.length ? 'registered' : registrationError ? 'error' : 'queued',
        ...state, projectName: globalThis.Project?.name ?? null, currentMode: state.mode, storagePermission, recordingAvailable: storagePermission,
        knowledgeAvailable: storagePermission, lastToolError, warnings };
}

function diagnosticsTools(z) {
    return [{ name: 'ysm_modeling_status', description: '检查插件和宿主版本、真实注册工具、当前工程及录制权限。', parameters: z.object({}), execute: pluginStatus }, {
        name: 'get_model_operation_status', description: '查询当前工程最近的 operationId 状态，无需再次提交写操作。',
        parameters: z.object({ projectId: z.string().min(1), operationId: z.string().min(1).max(128) }), execute: ledger.query,
    }];
}

function createTools(z) {
    const tools = [
        ...diagnosticsTools(z), ...inspectionControlTools(z), ...stateTools(z), ...geometryTools(z), ...relationshipTools(z), ...gapTools(z), ...previewTools(z),
        ...traceTools(z), ...articulationTools(z), ...uvTools(z), ...modelingTools(z), ...recordingTools(z), ...knowledgeTools(z),
        ...facePaintTools(z), ...referenceTools(z), ...reviewTools(z), ...rigTools(z), ...formTools(z),
    ];
    return [...tools, ...batchTools(z, tools, {
        ...modelingPreparers, apply_gap_candidate: prepareGapCandidate,
        assign_uv_inherit_density(args) {
            if (args.previewOnly === true) throw modelError('PREVIEW_NOT_SUPPORTED_IN_BATCH', '批量编辑会提交 UV。请使用独立工具预览。');
            return prepareUvAssignment(args);
        },
    })].map(tool => ({ ...tool, parameters: protectSchema(z, { ...tool, parameters: inspectionSchema(z, tool) }) }));
}

function needsProject(name) {
    return !offlineTools.has(name) && (!name.startsWith('knowledge_') || name === 'knowledge_adapt');
}

function serializable(result) {
    return JSON.parse(JSON.stringify(result));
}

async function executeTool(tool, args, context, { interactive = false } = {}) {
    try {
        const write = isModelWrite(tool.name, args || {});
        const state = write && interactive ? projectState() : null;
        const input = state ? { projectId: state.projectId, expectedRevision: state.revision, ...args } : args;
        if (!write && needsProject(tool.name)) checkProject(input);
        const parsed = tool.parameters.safeParse(input);
        if (!parsed.success) throw modelError('INVALID_PARAMETERS', '工具参数无效。', parsed.error.issues);
        if (interactive && /^(modeling_record_|knowledge_)/.test(tool.name)) ensureRecordingStorage({ interactive });
        const run = async () => {
            const result = await runInspection(tool, parsed.data, context);
            if (result?.ok === false) lastToolError = { tool: tool.name, code: result.code || 'TOOL_FAILED', message: result.error };
            if (Array.isArray(result?.content)) return result;
            return serializable({ ...projectState(), ...result });
        };
        return write ? await ledger.execute(tool.name, parsed.data, run) : await run();
    } catch (error) {
        lastToolError = { tool: tool.name, code: error.code || 'TOOL_FAILED', message: error.message || String(error) };
        return serializable({ ok: false, code: lastToolError.code, error: lastToolError.message,
            ...projectState(), ...(error.details ? { details: error.details } : {}) });
    }
}

function disposeRegistrations() {
    for (const dispose of disposers.splice(0)) dispose();
}

function setupMcp() {
    const queue = globalThis.MCP_QUEUE ??= [];
    bridgeEntry = {
        plugin: ID,
        setup(mcp) {
            if (bridgeEntry !== this) return;
            disposeRegistrations();
            registrationError = undefined;
            try {
                for (const tool of createTools(mcp.z)) {
                    const dispose = mcp.registerTool({
                        name: tool.name, description: tool.description, parameters: tool.parameters, plugin: ID,
                        annotations: { title: tool.title || tool.name, readOnlyHint: readOnlyTools.has(tool.name) },
                        async execute(args, context) {
                            const result = await executeTool(tool, args, context);
                            if (Array.isArray(result.content)) return result;
                            const response = mcp.createJsonResult(result);
                            if (result.ok === false) response.isError = true;
                            return response;
                        },
                    });
                    if (typeof dispose === 'function') disposers.push(dispose);
                }
            } catch (error) {
                disposeRegistrations();
                registrationError = error.message || String(error);
                console.error('[YSM 建模] MCP 工具注册失败', error);
                Blockbench.showQuickMessage('YSM MCP 工具注册失败，请查看控制台。', 3500);
            }
        },
    };
    queue.push(bridgeEntry);
}

function disposeMcp() {
    const queue = globalThis.MCP_QUEUE;
    if (Array.isArray(queue)) {
        const index = queue.indexOf(bridgeEntry);
        if (index >= 0) queue.splice(index, 1);
    }
    bridgeEntry = undefined;
    disposeRegistrations();
}

const shortcuts = {
    set_model_reference: '载入参考图', compare_model_reference: '对比参考轮廓', clear_model_reference: '清除参考图',
    get_face_grid: '读取面像素', paint_face_grid: '按矩阵绘制', shade_model_base: '分级明暗',
    request_model_review: '请作者审图', get_model_review: '查看作者意见', inspect_gap_candidate: '展开补形方案',
    audit_ysm_rig: '检查骨架', generate_ysm_motion: '生成基础动作',
    create_hollow_shell: '空心结构', create_cube_array: '方块阵列', create_grid_relief: '矩阵浮雕',
    ysm_modeling_status: '检查插件和 MCP 状态', get_cube_geometry: '查询方块几何', preview_component: '局部多角度预览',
    inspect_cube_relationships: '检查方块关系', fit_gap_cube: '预览镶嵌补块',
    trace_cube_links: '识别共边树', rotate_linked_cubes: '联动旋转分支',
    analyze_uv_density: '分析 UV 密度', assign_uv_inherit_density: '预览继承 UV',
};

function suggestedArgs(name) {
    const selected = (Cube.selected || []).map(cube => cube.uuid);
    if (name === 'generate_ysm_motion') return { name: 'animation.main.ys_idle', template: 'idle', boneMap: { body: 'UpperBody', head: 'Head' }, previewOnly: true };
    if (name === 'set_model_reference') return { pickFile: true };
    if (name === 'compare_model_reference') return { ...(selected.length ? { targets: selected } : {}), view: 'front' };
    if (name === 'request_model_review') return { targets: selected, title: '阶段审查', question: '轮廓、色阶和接缝是否需要调整？', views: ['front', 'iso_front_right'] };
    if (name === 'get_face_grid') return { target: selected[0], face: 'north' };
    if (name === 'paint_face_grid') return { target: selected[0], face: 'north', rows: ['.A.', 'ABA'], palette: { A: '#FFD7AA', B: '#FFF9E8' }, visualize: true, previewOnly: true };
    if (name === 'shade_model_base') return { targets: selected, levels: 4, strength: 0.25, previewOnly: true };
    if (name === 'create_hollow_shell') return { from: [-4, 0, -4], to: [4, 8, 4], thickness: 1, openFaces: ['north'], previewOnly: true };
    if (name === 'create_cube_array') return { source: selected[0], mode: 'linear', count: 3, step: [3, 0, 0], previewOnly: true };
    if (name === 'create_grid_relief') return { grid: [[0, 1, 0], [1, 2, 1], [0, 1, 0]], previewOnly: true };
    if (name === 'get_cube_geometry') return { includeEdges: true, includeNormals: true, includeParentTransform: true };
    if (name === 'preview_component') return { views: ['front', 'left', 'iso_front_left'], contextMode: 'ghost', showPivot: true };
    if (name === 'fit_gap_cube') return { sources: selected.slice(0, 2), previewOnly: true };
    if (name === 'trace_cube_links') return { root: selected[0], targets: selected };
    if (name === 'rotate_linked_cubes') return { links: [], hinge: selected[1], angle: 7.5, previewOnly: true, visualize: true };
    if (name === 'inspect_silhouette') return { ...(selected.length ? { ids: selected } : {}), limit: 20 };
    if (name === 'inspect_cube_relationships') return { ids: selected, visualize: true };
    if (name === 'assign_uv_inherit_density') return { targets: selected.slice(1), reference: selected[0], previewOnly: true };
    return {};
}

function gapControls(input, requestPreview) {
    const panel = document.createElement('fieldset');
    const title = document.createElement('legend');
    title.textContent = '自由端与补块';
    const enableLabel = document.createElement('label');
    const enable = document.createElement('input');
    enable.type = 'checkbox';
    enableLabel.append(enable, ' 使用滑块覆盖 JSON 对应参数');
    const intent = document.createElement('select');
    intent.setAttribute('aria-label', '补形意图');
    for (const [value, text] of [['', '自动'], ['raised_pleat', '外提亮褶'], ['inset_join', '内沉收口']]) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        intent.append(option);
    }
    panel.append(title, enableLabel, document.createElement('br'), '补形意图 ', intent);
    const controls = [
        ['左侧缩短', 0, 2, 0.01, 0], ['右侧缩短', 0, 2, 0.01, 0],
        ['补块厚度', 0.01, 2, 0.01, 0.30], ['表面内缩', 0, 0.30, 0.005, 0.005],
        ['绕父级 Y 旋转（可选角度）', -180, 180, 1, 0],
        ['最小偏移', 0, 0.5, 0.005, 0.005], ['最大偏移', 0, 0.5, 0.005, 0.015],
    ];
    let timer;
    const rotationLabel = document.createElement('label');
    const rotation = document.createElement('input');
    rotation.type = 'checkbox';
    rotationLabel.append(rotation, ' 使用指定取向');
    panel.append(document.createElement('br'), rotationLabel);
    const sliders = controls.map(([name, min, max, step, value]) => {
        const label = document.createElement('label');
        const slider = document.createElement('input');
        Object.assign(slider, { type: 'range', min, max, step, value });
        const output = document.createElement('output');
        output.value = value;
        slider.addEventListener('input', () => { output.value = slider.value; update(); });
        label.append(`${name} `, slider, output);
        panel.append(document.createElement('br'), label);
        return slider;
    });
    function update() {
        if (!enable.checked) return;
        let args;
        try { args = JSON.parse(input.value); } catch { return; }
        if (!Array.isArray(args?.sources) || args.sources.length !== 2) return;
        const [left, right, thickness, inset, yaw, low, high] = sliders.map(slider => Number(slider.value));
        Object.assign(args, { previewOnly: true, allowSourceResize: true, trimAmounts: [left, right],
            maxTrim: Math.max(0.5, left, right), preferredThickness: thickness, targetInset: inset });
        if (intent.value) {
            args.intent = intent.value;
            args.offsetRange = [low, high];
            args.candidateCount ??= 3;
            delete args.targetInset;
        } else {
            delete args.intent;
            delete args.offsetRange;
        }
        if (rotation.checked) args.candidateRotation = [0, yaw, 0];
        else delete args.candidateRotation;
        input.value = JSON.stringify(args, null, 2);
        input.dispatchEvent(new Event('input'));
        clearTimeout(timer);
        const snapshot = input.value;
        timer = setTimeout(() => { if (enable.checked && input.value === snapshot) requestPreview(); }, 350);
    }
    panel.append(document.createElement('br'), '外凸上限默认 0.02；偏移范围不会放宽上限。');
    function toggleIntent() {
        sliders[3].disabled = Boolean(intent.value);
        sliders[5].disabled = sliders[6].disabled = !intent.value;
    }
    toggleIntent();
    intent.addEventListener('change', toggleIntent);
    panel.addEventListener('change', update);
    return { panel, cancel: () => clearTimeout(timer) };
}

function showToolbox(initialTool) {
    dialog?.hide();
    const tools = createTools(nativeZod);
    const panel = document.createElement('div');
    const select = document.createElement('select');
    for (const tool of tools) {
        const option = document.createElement('option');
        option.value = tool.name;
        option.textContent = shortcuts[tool.name] ? `${shortcuts[tool.name]} · ${tool.name}` : tool.name;
        select.append(option);
    }
    select.value = initialTool || 'preview_component';
    const description = document.createElement('p');
    const input = document.createElement('textarea');
    input.rows = 6;
    input.style.width = '100%';
    input.setAttribute('aria-label', '工具参数 JSON');
    const output = document.createElement('div');
    output.setAttribute('aria-live', 'polite');
    const statusLine = document.createElement('p');
    const updateStatusLine = () => {
        const status = pluginStatus();
        statusLine.textContent = `v${status.pluginVersion} · MCP ${status.registeredToolCount} 项 · ${Project?.name || '未打开工程'} · 本地存储${status.storagePermission ? '可用' : '待授权'}`;
    };
    let submit;
    let generation = 0;
    const gap = gapControls(input, () => { if (select.value === 'fit_gap_cube') submit?.(); });
    const change = () => {
        generation++;
        const tool = tools.find(item => item.name === select.value);
        description.textContent = tool.description;
        gap.cancel();
        gap.panel.hidden = tool.name !== 'fit_gap_cube';
        updateStatusLine();
        input.value = JSON.stringify(suggestedArgs(tool.name), null, 2);
        output.replaceChildren();
    };
    input.addEventListener('input', () => { generation++; gap.cancel(); output.replaceChildren(); });
    select.addEventListener('change', change);
    change();
    panel.append(statusLine, select, description, gap.panel, input, output);

    function appendImage(content) {
        if (content.mimeType !== 'image/png' && content.mimeType !== 'image/jpeg') return;
        const image = document.createElement('img');
        image.alt = '模型预览';
        if (select.value === 'paint_face_grid') {
            image.alt = output.querySelector('img') ? '绘制后' : '绘制前';
            image.style.cssText = 'width:38%;max-height:220px;object-fit:contain;image-rendering:pixelated;vertical-align:middle';
            output.append(image.alt);
        }
        image.style.maxWidth = '100%';
        image.src = `data:${content.mimeType};base64,${content.data}`;
        output.append(image);
    }

    async function showResult(result, request) {
        const content = result.content || [];
        for (const item of content) {
            if (item.type === 'image') appendImage(item);
        }
        let data = result.structuredContent || result;
        if (content.length && !result.structuredContent) {
            const text = content.find(item => item.type === 'text')?.text || '';
            try { data = JSON.parse(text); } catch { data = { message: text }; }
        }
        function nextStep(label, toolName, args) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', () => {
                select.value = toolName;
                change();
                input.value = JSON.stringify(args, null, 2);
            });
            output.append(button);
        }
        const toolName = select.value;
        if (toolName === 'set_model_reference' && data.referenceId) {
            nextStep('载入轮廓对比参数', 'compare_model_reference', { ...suggestedArgs('compare_model_reference'), referenceId: data.referenceId });
        }
        if (toolName === 'request_model_review' && data.id) nextStep('载入反馈查询', 'get_model_review', { id: data.id });
        if (toolName === 'get_face_grid' && data.textureVersion) {
            nextStep('编辑此面矩阵', 'paint_face_grid', { target: data.cubeId, face: data.face, rows: data.rows,
                palette: data.palette, previewOnly: true, visualize: true, projectId: data.projectId,
                expectedRevision: data.revision, expectedTextureVersion: data.textureVersion });
        }
        const paintPreview = ['paint_face_grid', 'shade_model_base'].includes(toolName) && data.textureVersion && data.changedPixels > 0;
        const buildPreview = ['create_hollow_shell', 'create_cube_array', 'create_grid_relief', 'generate_ysm_motion'].includes(toolName) && data.previewOnly;
        if (request && (paintPreview || buildPreview) && data.applied === false && data.projectId && data.revision != null) {
            const apply = document.createElement('button');
            apply.type = 'button';
            apply.textContent = paintPreview ? `写入 ${data.changedPixels} 个纹素` : data.animation ? `新建动作 ${data.animation.name}` : `新建 ${data.count} 个方块`;
            apply.addEventListener('click', () => run({ ...request, previewOnly: false, projectId: data.projectId,
                expectedRevision: data.revision, ...(paintPreview && { expectedTextureVersion: data.textureVersion }) }));
            output.append(apply);
        }
        if (select.value === 'fit_gap_cube' && !data.applied) {
            for (const [index, candidate] of (data.candidates || []).entries()) {
                const candidateId = candidate.candidateId || candidate.id;
                if (!candidateId || candidate.eligible === false || candidate.acceptable === false || candidate.hardConstraintsSatisfied === false) continue;
                const button = document.createElement('button');
                const offset = candidate.actualOffset == null ? '' : ` · 偏移 ${candidate.actualOffset}`;
                button.textContent = `应用候选 ${index + 1} · ${candidate.strategy}${offset}`;
                button.addEventListener('click', async () => {
                    button.disabled = true;
                    const tool = tools.find(item => item.name === 'apply_gap_candidate');
                    output.replaceChildren();
                    await showResult(await executeTool(tool, { candidateId, projectId: data.projectId, expectedRevision: data.revision }));
                });
                const row = document.createElement('div');
                row.append(button, ` 覆盖 ${(candidate.gapCoverage * 100).toFixed(1)}% · 最大外凸 ${candidate.maxExternalProtrusion}`);
                output.append(row);
                if (!data.preview) nextStep(`展开候选 ${index + 1}`, 'inspect_gap_candidate', { candidateId });
            }
        }
        if (toolName === 'inspect_gap_candidate' && data.candidate?.eligible && content.some(item => item.type === 'image')) {
            nextStep('载入此候选提交参数', 'apply_gap_candidate', { candidateId: data.candidate.candidateId,
                projectId: data.projectId, expectedRevision: data.revision });
        }
        if (select.value === 'trace_cube_links' && data.ready) {
            const hinge = document.createElement('select');
            hinge.setAttribute('aria-label', '联动分支起点');
            const names = new Map(Cube.all.map(cube => [cube.uuid, cube.name]));
            const edges = data.links ?? request.targets.map(id => Cube.all.find(c => c.uuid === id || c.name === id)?.uuid)
                .filter(id => id && id !== data.root).map(child => ({ child }));
            for (const { child, parentEdge } of edges) {
                const option = document.createElement('option');
                option.value = child;
                option.textContent = `${names.get(child)} · ${child.slice(0, 8)}${parentEdge ? ` · 父边 ${parentEdge}` : ''}`;
                hinge.append(option);
            }
            const next = document.createElement('button');
            next.textContent = '载入分支旋转参数';
            next.addEventListener('click', () => {
                select.value = 'rotate_linked_cubes';
                change();
                input.value = JSON.stringify({ links: data.links, linkTreeId: data.linkTreeId, hinge: hinge.value, tolerance: data.tolerance,
                    angle: 7.5, previewOnly: true, visualize: true, projectId: data.projectId, expectedRevision: data.revision }, null, 2);
            });
            output.append(hinge, next);
        }
        if (select.value === 'rotate_linked_cubes' && data.previewOnly && request && data.projectId && data.revision != null) {
            const apply = document.createElement('button');
            apply.textContent = `应用已预览的旋转 ${request.angle}°`;
            apply.addEventListener('click', () => {
                run({ ...request, previewOnly: false, visualize: false,
                    projectId: data.projectId, expectedRevision: data.revision });
            });
            output.append(apply);
        }
        if (select.value.startsWith('inspect_') && Array.isArray(data.issues)) {
            const issueTool = tools.find(item => item.name === 'preview_issue');
            const list = document.createElement('ul');
            const filters = document.createElement('div');
            const severity = document.createElement('select');
            const bone = document.createElement('select');
            const types = document.createElement('select');
            for (const [select, label] of [[severity, '严重度'], [bone, '骨骼'], [types, '问题类型']]) {
                select.setAttribute('aria-label', label);
                filters.append(document.createTextNode(`${label} `), select, document.createTextNode(' '));
            }
            const ranks = { error: 3, warning: 2, info: 1 };
            const issues = data.issues.filter(issue => issue.issueId).sort((a, b) => (ranks[b.severity] || 0) - (ranks[a.severity] || 0));
            const groups = new Map((Cube.all || []).map(cube => [cube.uuid, cube.parent?.name ?? '根级']));
            const addOptions = (select, values) => {
                for (const value of ['', ...new Set(values.filter(Boolean))]) {
                    const option = document.createElement('option');
                    option.value = value;
                    option.textContent = value || '全部';
                    select.append(option);
                }
            };
            addOptions(severity, issues.map(issue => issue.severity));
            addOptions(types, issues.map(issue => issue.type));
            addOptions(bone, issues.flatMap(issue => (issue.cubeIds || []).map(id => groups.get(id))));
            const rows = [];
            for (const issue of issues) {
                const row = document.createElement('li');
                const button = document.createElement('button');
                button.textContent = `${issue.severity} · ${issue.type} · 局部特写`;
                button.addEventListener('click', async () => {
                    if (!issueTool || busy) return;
                    button.disabled = true;
                    try {
                        const zoom = await executeTool(issueTool, { issueId: issue.issueId });
                        const image = zoom.content?.find(item => item.type === 'image');
                        if (image) appendImage(image);
                        else output.append(document.createTextNode(zoom.error || '该问题没有可用特写。'));
                    } finally { button.disabled = false; }
                });
                row.append(button);
                rows.push({ row, issue });
                list.append(row);
            }
            const filter = () => {
                for (const { row, issue } of rows) {
                    row.hidden = Boolean((severity.value && severity.value !== issue.severity) || (types.value && types.value !== issue.type) ||
                        (bone.value && !issue.cubeIds?.some(id => groups.get(id) === bone.value)));
                }
            };
            filters.addEventListener('change', filter);
            if (list.childElementCount) output.append(filters, list);
        }
        updateStatusLine();
        const details = document.createElement('pre');
        details.style.whiteSpace = 'pre-wrap';
        details.style.maxHeight = '15em';
        details.style.overflow = 'auto';
        details.textContent = JSON.stringify(data, null, 2);
        output.append(details);
    }

    let busy = false;
    submit = () => {
        if (dialog !== box || busy) return false;
        let args;
        try { args = JSON.parse(input.value); } catch {
            output.textContent = '参数不是有效的 JSON 对象。';
            return false;
        }
        return run(args);
    };
    function run(args) {
        if (dialog !== box || busy) return false;
        if (!args || typeof args !== 'object' || Array.isArray(args)) {
            output.textContent = '请填写 JSON 对象。';
            return false;
        }
        gap.cancel();
        const ticket = ++generation;
        output.textContent = '正在执行…';
        busy = true;
        executeTool(tools.find(item => item.name === select.value), args, undefined, { interactive: true }).then(result => {
            if (dialog !== box || ticket !== generation) return;
            output.replaceChildren();
            return showResult(result, args);
        }).finally(() => { busy = false; });
        return false;
    }
    const box = new Dialog(`${ID}_tools`, {
        title: 'YSM 建模工具', width: 630, lines: [], confirmText: '执行', cancelText: '关闭',
        onOpen() { box.object?.querySelector('.dialog_content')?.replaceChildren(panel); },
        onConfirm: submit,
        onCancel() { gap.cancel(); if (dialog === box) dialog = undefined; },
    });
    dialog = box;
    box.show();
    const content = box.object?.querySelector('.dialog_content');
    if (content && !content.contains(panel)) content.replaceChildren(panel);
}

function addAction(id, name, icon, click) {
    const action = new Action(`${ID}_${id}`, { name, icon, click });
    actions.push(action);
    MenuBar.addAction(action, 'tools');
}

const host = typeof BBPlugin !== 'undefined' ? BBPlugin : Plugin;
host.register(ID, {
    title: 'YSM 建模助手', author: 'Lyingice', version: VERSION, min_version: '5.2.0', variant: 'desktop',
    icon: 'view_in_ar', description: '查询世界几何、预览局部结构、镶嵌补块与录制可回放的建模教学。',
    onload() {
        cleanups.push(installProjectState(), installRecording());
        for (const event of ['unselect_project', 'select_project', 'close_project', 'undo', 'redo']) {
            Blockbench.on(event, resetLinkCache);
            cleanups.push(() => Blockbench.removeListener(event, resetLinkCache));
        }
        setupMcp();
        addAction('status', 'YSM 插件状态', 'info', () => showToolbox('ysm_modeling_status'));
        addAction('toolbox', 'YSM 建模工具', 'view_in_ar', () => showToolbox());
        addAction('preview', 'YSM 局部预览', 'visibility', () => showToolbox('preview_component'));
        addAction('links', 'YSM 共边联动', 'link', () => showToolbox('trace_cube_links'));
        addAction('fit', 'YSM 镶嵌补块', 'extension', () => showToolbox('fit_gap_cube'));
        addAction('inspect', 'YSM 模型检查', 'find_in_page', () => showToolbox('inspect_silhouette'));
        addAction('reference', 'YSM 参考图对照', 'compare', () => showToolbox('set_model_reference'));
        addAction('paint', 'YSM 面像素绘制', 'palette', () => showToolbox('get_face_grid'));
        addAction('recording', 'YSM 建模教学录制', 'fiber_manual_record', showRecordingPanel);
    },
    onunload() {
        disposeMcp();
        ledger.clear();
        cancelAllInspections();
        for (const dispose of cleanups.splice(0).reverse()) dispose?.();
        for (const action of actions.splice(0)) action.delete();
        dialog?.hide();
        dialog = undefined;
        resetReviews();
        resetReferences();
        resetLinkCache();
        resetGapCandidates();
        resetPreviews();
    },
});
