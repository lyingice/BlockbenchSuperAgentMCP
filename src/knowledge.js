import { ensureRecordingStorage, readRecording, recordingImage, replayRecording, writeLocalFile } from './recording.js';
import { geometryFor, geometryForSpec, modelError, resolveCubes } from './geometry.js';
import { modelingPreparers, modelingTools } from './modeling.js';
import { renderComponent } from './preview.js';
import { checkProject, projectParameters } from './transaction.js';
import { sampleUvDensities } from './uv.js';

const SCHEMA_VERSION = 1;
const STATUSES = ['author_verified', 'experimental', 'inferred', 'rejected'];
const DEFAULT_STATUSES = STATUSES.filter(status => status !== 'rejected');

function directory() {
    const { root, path } = ensureRecordingStorage();
    return path.join(root, 'knowledge');
}

function entryFile(id) {
    if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id ?? '')) throw new Error('知识条目 ID 无效。');
    return ensureRecordingStorage().path.join(directory(), `${id}.json`);
}

function lookup(id) {
    const { fs } = ensureRecordingStorage();
    const file = entryFile(id);
    if (!fs.existsSync(file)) throw new Error(`找不到知识条目 ${id}。`);
    const entry = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (entry.schemaVersion !== SCHEMA_VERSION || entry.id !== id || !STATUSES.includes(entry.status)) {
        throw new Error(`知识条目 ${id} 的数据版本或格式无效。`);
    }
    return entry;
}

function save(entry) {
    ensureRecordingStorage().fs.mkdirSync(directory(), { recursive: true });
    writeLocalFile(entryFile(entry.id), JSON.stringify(entry, null, 2));
    return entry;
}

function entries() {
    const fs = ensureRecordingStorage().fs;
    if (!fs.existsSync(directory())) return [];
    return fs.readdirSync(directory(), { withFileTypes: true })
        .filter(item => item.isFile() && /^[a-z0-9][a-z0-9_-]{0,79}\.json$/i.test(item.name))
        .map(item => lookup(item.name.slice(0, -5)));
}

function imagesFrom(recordingId, row, phase) {
    if (!row || !recordingId) return [];
    return Object.values(row.screenshots?.[phase] || {}).map(file => ({ recordingId, file }));
}

function references(record) {
    const { id } = record.manifest;
    const first = record.steps.find(row => Object.keys(row.screenshots?.before || {}).length);
    const last = record.steps.findLast(row => Object.keys(row.screenshots?.after || {}).length);
    const mark = record.annotations.findLast(row => Object.keys(row.screenshots?.current || {}).length);
    return { before: imagesFrom(id, first, 'before'), after: last ? imagesFrom(id, last, 'after') : imagesFrom(id, mark, 'current') };
}

function recordingSummary(entry) {
    if (!entry.recordingId) return undefined;
    const record = readRecording(entry.recordingId);
    return { id: entry.recordingId, stepCount: record.manifest.stepCount, title: record.manifest.title,
        initial: record.manifest.initial.counts, images: references(record), recordingTerms: [record.manifest.title, record.manifest.scenario,
            ...record.steps.map(row => `${row.operation} ${row.undoLabel || ''}`), ...record.annotations.map(row => row.text)].join(' ') };
}

function validateEntry(entry) {
    if (!entry.title.trim()) throw new Error('请输入技巧名称。');
    if (!/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/.test(entry.category)) throw new Error('分类应使用小写英文路径，例如 clothing/skirt。');
    for (const ref of [...(entry.beforeImages || []), ...(entry.afterImages || [])]) recordingImage(ref.recordingId, ref.file);
    return { ...entry, recording: recordingSummary(entry) };
}

function add({ status = 'experimental', ...fields }) {
    if (!['experimental', 'inferred'].includes(status)) throw new Error('新增条目需从试验或推断状态开始。');
    const now = new Date().toISOString();
    return save(validateEntry({ ...fields, id: globalThis.crypto.randomUUID(), schemaVersion: SCHEMA_VERSION,
        revision: 1, status, createdAt: now, updatedAt: now, reviews: [] }));
}

function checkRevision(entry, expectedRevision) {
    if (expectedRevision !== undefined && expectedRevision !== entry.revision) {
        throw new Error(`知识条目已更新，当前修订为 ${entry.revision}。`);
    }
}

function update({ id, expectedRevision, ...fields }) {
    const entry = lookup(id);
    checkRevision(entry, expectedRevision);
    const patch = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
    if (!Object.keys(patch).some(key => JSON.stringify(patch[key]) !== JSON.stringify(entry[key]))) return entry;
    const status = entry.status === 'author_verified' ? 'experimental' : entry.status;
    return save(validateEntry({ ...entry, ...patch, status, revision: entry.revision + 1, updatedAt: new Date().toISOString() }));
}

function review({ id, status, reviewer, reason, authorConfirmed = false, expectedRevision }) {
    const entry = lookup(id);
    checkRevision(entry, expectedRevision);
    if (!reviewer.trim() || !reason.trim()) throw new Error('请提供审核人和原始审核说明。');
    if ((status === 'author_verified' || status === 'rejected') && !authorConfirmed) {
        throw new Error('请在作者明确认可或否定之后，提交作者确认和原始审核说明。');
    }
    const now = new Date().toISOString();
    return save({ ...entry, status, revision: entry.revision + 1, updatedAt: now,
        reviews: [...entry.reviews, { status, reviewer, reason, authorConfirmed, at: now, fromRevision: entry.revision }] });
}

function reviewedByAuthor(entry) {
    const review = entry.reviews?.at(-1);
    return entry.status === 'author_verified' && review?.status === 'author_verified' && review.authorConfirmed === true &&
        review.fromRevision + 1 === entry.revision;
}

export function authorGapTechnique({ id, category } = {}) {
    if (!id && !category) return null;
    const candidates = id ? [lookup(id)] : entries().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
    for (const entry of candidates) {
        if (!reviewedByAuthor(entry) || (category && entry.category !== category && !entry.category.startsWith(`${category}/`))) continue;
        const technique = entry.dimensionChanges?.gapFit;
        if (!technique) continue;
        const { trimFractions, relativeRotation, thicknessScale, insetScale, pivotVertex } = technique;
        const isVector = (value, length) => Array.isArray(value) && value.length === length && value.every(Number.isFinite);
        if (!isVector(relativeRotation, 3) || !Number.isFinite(thicknessScale) || thicknessScale <= 0 ||
            !Number.isFinite(insetScale) || insetScale < 0 ||
            (trimFractions !== undefined && (!isVector(trimFractions, 2) || trimFractions.some(value => value < 0 || value >= 1))) ||
            (pivotVertex !== undefined && (typeof pivotVertex !== 'string' || !/^v[0-7]$/.test(pivotVertex)))) continue;
        return { id: entry.id, revision: entry.revision, category: entry.category, relativeRotation, thicknessScale, insetScale,
            ...(trimFractions !== undefined && { trimFractions }), ...(pivotVertex !== undefined && { pivotVertex }) };
    }
    return null;
}

function terms(text) {
    const result = new Set();
    for (const word of text.normalize('NFKC').toLowerCase().match(/\p{Script=Han}+|[a-z0-9]+/gu) || []) {
        if (/^\p{Script=Han}{2,}$/u.test(word)) {
            for (let index = 1; index < word.length; index++) result.add(word.slice(index - 1, index + 1));
        } else result.add(word);
    }
    return result;
}

function searchScore(entry, query) {
    const keywords = terms(query);
    if (!keywords.size) return 0;
    const primary = `${entry.title} ${entry.category} ${(entry.tags || []).join(' ')}`;
    const supporting = [entry.summary, entry.applicableScenarios, entry.unsuitableScenarios, entry.prerequisites,
        entry.originalNotes, entry.mistakes, entry.repairs, entry.uvMethod, entry.recording?.recordingTerms].flat().filter(Boolean).join(' ');
    const mainTerms = terms(primary);
    const supportTerms = terms(supporting);
    let score = 0;
    for (const keyword of keywords) score += mainTerms.has(keyword) ? 5 : supportTerms.has(keyword) ? 2 : 0;
    if (primary.normalize('NFKC').toLowerCase().includes(query.normalize('NFKC').toLowerCase())) score += 10;
    return score;
}

function search({ query = '', category, status = DEFAULT_STATUSES, offset = 0, limit = 10 } = {}) {
    const results = entries().filter(entry => (!category || entry.category === category || entry.category.startsWith(`${category}/`)) && status.includes(entry.status))
        .map(entry => ({ entry, score: searchScore(entry, query.trim()) }))
        .filter(item => !query.trim() || item.score > 0)
        .sort((a, b) => b.score - a.score || Number(b.entry.status === 'author_verified') - Number(a.entry.status === 'author_verified')
            || b.entry.updatedAt.localeCompare(a.entry.updatedAt) || a.entry.id.localeCompare(b.entry.id));
    return { total: results.length, offset, results: results.slice(offset, offset + limit).map(({ entry, score }) => ({
        id: entry.id, title: entry.title, category: entry.category, author: entry.author, status: entry.status,
        revision: entry.revision, score, summary: entry.summary, applicableScenarios: entry.applicableScenarios,
        unsuitableScenarios: entry.unsuitableScenarios, prerequisites: entry.prerequisites, rotationParams: entry.rotationParams,
        vertexSelection: entry.vertexSelection, dimensionChanges: entry.dimensionChanges, uvMethod: entry.uvMethod,
        thumbnail: entry.afterImages?.[0] ?? entry.recording?.images.after[0] ?? entry.beforeImages?.[0] ?? entry.recording?.images.before[0],
        recordingId: entry.recordingId,
    })) };
}

function get({ id, includeSteps = false, offset = 0, limit = 30 }) {
    const entry = lookup(id);
    const { recordingTerms, ...recording } = entry.recording || {};
    const result = { ...entry, recording: entry.recording ? recording : undefined };
    if (includeSteps && entry.recordingId) {
        const record = readRecording(entry.recordingId);
        result.steps = record.steps.slice(offset, offset + limit);
        result.annotations = record.annotations.slice(offset, offset + limit);
    }
    return result;
}

function preview({ id, step, limit = 4 }) {
    const entry = get({ id });
    let before;
    let after;
    let row;
    if (step !== undefined) {
        if (!entry.recordingId) throw new Error('知识条目没有关联录制。');
        row = readRecording(entry.recordingId).steps[step - 1];
        if (!row) throw new Error(`录制没有第 ${step} 步。`);
        before = imagesFrom(entry.recordingId, row, 'before');
        after = imagesFrom(entry.recordingId, row, 'after');
    } else {
        before = entry.beforeImages ?? entry.recording?.images.before ?? [];
        after = entry.afterImages ?? entry.recording?.images.after ?? [];
    }
    const refs = before.flatMap((image, index) => [image, after[index]].filter(Boolean)).concat(after.slice(before.length));
    const result = { id, title: entry.title, status: entry.status, source: entry.recordingId, step: row,
        rotationParams: entry.rotationParams, vertexSelection: entry.vertexSelection, uvMethod: entry.uvMethod,
        originalNotes: entry.originalNotes, unsuitableScenarios: entry.unsuitableScenarios, images: refs.slice(0, limit) };
    if (!refs.length) return result;
    return { content: [{ type: 'text', text: JSON.stringify(result) },
        ...result.images.map(ref => recordingImage(ref.recordingId, ref.file))] };
}

async function replayKnowledge({ id, ...args }) {
    const entry = lookup(id);
    if (!entry.recordingId) throw new Error('知识条目没有可回放的数据。');
    return { ...await replayRecording({ ...args, id: entry.recordingId }), knowledgeId: id, status: entry.status };
}

const LOCAL_AXES = ['x', 'y', 'z'];
const ADAPTABLE_OPERATIONS = new Map([
    ['resize', 'resize_from_anchor'], ['resize_from_anchor', 'resize_from_anchor'],
    ['adaptive_vertex_extrude', 'adaptive_vertex_extrude'], ['vertex_pivot_extrude', 'adaptive_vertex_extrude'],
    ['kink_extrude', 'adaptive_vertex_extrude'], ['create_bent_cube_chain', 'create_bent_cube_chain'],
]);
const ADAPT_EPSILON = 1e-6;
const MAX_SHAPE_DISTORTION = 4;
const UV_GEOMETRY_AXES = { north: [0, 1], south: [0, 1], east: [2, 1], west: [2, 1], up: [0, 2], down: [0, 2] };

function finiteVector(value) {
    return Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
}

function localSize(node) {
    if (finiteVector(node?.from) && finiteVector(node?.to)) return node.to.map((value, axis) => value - node.from[axis]);
    const dimensions = node?.localDimensions ?? node?.dimensions;
    return finiteVector(dimensions) ? dimensions : null;
}

function axisNumber(value) {
    return [0, 1, 2].includes(value) ? value : LOCAL_AXES.indexOf(typeof value === 'string' ? value.replace(/^local_/, '') : '');
}

function longestAxis(size) {
    return size.indexOf(Math.max(...size));
}

function adaptationError(code, message, details) {
    throw modelError(code, message, details);
}

function sourceBefore(record, row, id) {
    if (typeof id !== 'string') return null;
    if (Object.hasOwn(row.before?.nodes ?? {}, id)) return row.before.nodes[id];
    for (let index = row.step - 2; index >= 0; index--) {
        const previous = record.steps[index];
        if (Object.hasOwn(previous.after?.nodes ?? {}, id)) return previous.after.nodes[id];
        if (Object.hasOwn(previous.before?.nodes ?? {}, id)) return null;
    }
    const initial = record.manifest.initial?.nodes ?? {};
    return Object.hasOwn(initial, id) ? initial[id] : null;
}

function chooseAdaptationStep(rows, step) {
    if (step !== undefined) {
        const row = rows[step - 1];
        if (row && ADAPTABLE_OPERATIONS.has(row.operation)) return row;
        adaptationError('UNSUPPORTED_ADAPTATION_STEP', '该步骤没有可迁移的局部缩放或延展参数。', { step });
    }
    const supported = rows.filter(row => ADAPTABLE_OPERATIONS.has(row.operation));
    if (supported.length === 1) return supported[0];
    if (supported.length > 1) adaptationError('AMBIGUOUS_ADAPTATION_STEP', '条目有多个可分析步骤，请指定 step。',
        { steps: supported.map(row => ({ step: row.step, operation: row.operation })) });
    adaptationError('NO_ADAPTATION_EVIDENCE', '条目缺少可迁移的局部缩放或延展示范。');
}

function sourceTechnique(entry, step) {
    if (!entry.recordingId) {
        const rows = (entry.operationSequence ?? []).map((parameters, index) => ({ step: index + 1,
            operation: parameters?.type ?? parameters?.operation, parameters }));
        const row = chooseAdaptationStep(rows, step);
        return { row, raw: row.parameters, source: entry.sourceStructure, sourceId: null, created: [] };
    }
    const record = readRecording(entry.recordingId);
    const rows = record.steps.map((row, index) => ({ ...row, step: index + 1 }));
    const row = chooseAdaptationStep(rows, step);
    const raw = row.semantic?.args ?? row.parameters ?? {};
    const beforeNodes = row.before?.nodes ?? {};
    const afterNodes = row.after?.nodes ?? {};
    const selected = row.before?.selected ?? [];
    const inPlace = Object.keys(beforeNodes).filter(id => beforeNodes[id].type === 'cube' && afterNodes[id]?.type === 'cube');
    const reshape = ADAPTABLE_OPERATIONS.get(row.operation) === 'resize_from_anchor';
    const sourceId = raw.source ?? raw.id ?? raw.sourceCubeId ?? raw.sourceCube ??
        (reshape && inPlace.length === 1 ? inPlace[0] : selected.length === 1 ? selected[0] : null);
    const source = sourceBefore(record, row, sourceId);
    if (!source || source.type !== 'cube') adaptationError('SOURCE_CUBE_UNRESOLVED', '录制步骤无法确定唯一的原始方块。', { step: row.step });
    const actualCreated = Object.keys(afterNodes).filter(id => !Object.hasOwn(beforeNodes, id) && afterNodes[id].type === 'cube');
    const recordedCreated = raw.createdCubeId ?? raw.createdCube;
    const keys = row.semantic?.created ?? (recordedCreated ? [recordedCreated] : actualCreated);
    const geometryChanged = (a, b) => !b || ['type', 'parent', 'from', 'to', 'origin', 'rotation', 'inflate', 'matrix', 'dimensions']
        .some(field => JSON.stringify(a[field]) !== JSON.stringify(b[field]));
    const unrelated = Object.keys(beforeNodes).filter(id => (!reshape || id !== sourceId) && geometryChanged(beforeNodes[id], afterNodes[id]));
    const createdGroups = Object.keys(afterNodes).some(id => !Object.hasOwn(beforeNodes, id) && afterNodes[id].type !== 'cube');
    if (unrelated.length || createdGroups || (reshape && (!afterNodes[sourceId] || actualCreated.length))) {
        adaptationError('INCOMPATIBLE_SOURCE_STRUCTURE', '步骤同时改变了其他方块几何或层级，无法确认单方块技巧。', { affected: unrelated });
    }
    if (new Set(keys).size !== actualCreated.length || keys.some(id => !actualCreated.includes(id)) || (!reshape && !actualCreated.length)) {
        adaptationError('INCONSISTENT_RECORDING', '步骤生成的方块与录制参数不一致。', { step: row.step });
    }
    return { row, raw, source, sourceId, after: afterNodes[sourceId], created: keys.map(id => afterNodes[id]),
        sourceEulerOrder: globalThis.Formats?.[record.manifest.format]?.euler_order };
}

function normalizeResize({ row, raw, source, after }, size) {
    let axis = axisNumber(raw.axis);
    let amount = raw.amount;
    let anchor = raw.anchor;
    if (after) {
        const afterSize = localSize(after);
        if (!afterSize) adaptationError('INCONSISTENT_RECORDING', '缩放步骤缺少操作后的局部尺寸。');
        const changed = afterSize.map((value, i) => Math.abs(value) - size[i]);
        const axes = changed.flatMap((value, i) => Math.abs(value) > ADAPT_EPSILON ? [i] : []);
        if (axes.length !== 1 || (axis !== -1 && axis !== axes[0]) ||
            source.parent !== after.parent || JSON.stringify(source.origin) !== JSON.stringify(after.origin) ||
            JSON.stringify(source.rotation) !== JSON.stringify(after.rotation) || source.inflate !== after.inflate ||
            (finiteVector(source.from) && finiteVector(after.from) && [0, 1, 2].some(i => i !== axes[0] &&
                (source.from[i] !== after.from[i] || source.to[i] !== after.to[i])))) {
            adaptationError('INCOMPATIBLE_SOURCE_STRUCTURE', '录制包含多轴缩放、位移或姿态变化，无法提取单轴锚定操作。');
        }
        axis = axes[0];
        if (Math.sign(afterSize[axis]) !== Math.sign(localSize(source)[axis])) {
            adaptationError('INCOMPATIBLE_SOURCE_STRUCTURE', '录制中的自由端越过锚点或缩放至零。');
        }
        if (Number.isFinite(amount) && Math.abs(amount - changed[axis]) > ADAPT_EPSILON) {
            adaptationError('INCONSISTENT_RECORDING', '录制的缩放参数与实际尺寸变化不一致。');
        }
        amount = changed[axis];
        if (row.operation === 'resize') {
            const fixedFrom = Math.abs(source.from[axis] - after.from[axis]) <= ADAPT_EPSILON;
            const fixedTo = Math.abs(source.to[axis] - after.to[axis]) <= ADAPT_EPSILON;
            if (fixedFrom === fixedTo) adaptationError('SOURCE_ANCHOR_UNRESOLVED', '无法从录制确认缩放时固定的局部端点。');
            anchor = { type: 'side', side: fixedTo ? 'to' : 'from' };
        }
    }
    if (axis === -1 && raw.axis === undefined) axis = longestAxis(size);
    if (!Number.isFinite(amount) || !(size[axis] > ADAPT_EPSILON) || size[axis] + amount <= ADAPT_EPSILON) {
        adaptationError('INVALID_RELATIVE_RESIZE', '来源尺寸或缩放参数无法形成有效的局部比例。');
    }
    if (!anchor) {
        const fixedTo = finiteVector(source.origin) && finiteVector(source.from) && finiteVector(source.to) &&
            Math.abs(source.origin[axis] - source.to[axis]) < Math.abs(source.origin[axis] - source.from[axis]);
        anchor = { type: 'side', side: fixedTo ? 'to' : 'from' };
    }
    return { axis, amountRatio: amount / size[axis], anchor };
}

function normalizeExtrusions({ row, raw, created, source, sourceEulerOrder }, size, type) {
    const chain = type === 'create_bent_cube_chain';
    const steps = chain ? raw.segments : [raw];
    if (!Array.isArray(steps) || !steps.length || steps.length > 32 || (created.length && created.length !== steps.length)) {
        adaptationError('INCONSISTENT_RECORDING', '延展段参数与录制生成的方块数不匹配，或超过 32 段预览上限。');
    }
    let previousSize = size;
    let previousAxis;
    const defaults = raw.segmentDefaults ?? {};
    return steps.map((segment, index) => {
        const params = { ...defaults, ...segment };
        const legacy = row.operation === 'kink_extrude' || row.operation === 'vertex_pivot_extrude';
        let direction = params.direction;
        if (legacy && [1, -1].includes(params.directionSign)) direction = params.directionSign === 1 ? 'positive' : 'negative';
        if (Array.isArray(direction) || (params.coordinateSpace && params.coordinateSpace !== 'local')) {
            adaptationError('WORLD_SPACE_DIRECTION', '步骤使用世界坐标方向，无法确认跨工程的局部方向。', { segment: index + 1 });
        }
        const directedAxis = typeof direction === 'string' && /^[+-][xyz]$/.test(direction) ? direction[1] : undefined;
        const requestedAxis = directedAxis ?? params.axis ?? params.extensionAxis ?? previousAxis ?? 'auto';
        const axis = requestedAxis === 'auto' ? longestAxis(previousSize) : axisNumber(requestedAxis);
        const section = [0, 1, 2].filter(component => component !== axis);
        const rotation = (legacy ? params.relativeRotation : params.rotation) ?? [0, 0, 0];
        const order = params.eulerOrder ?? sourceEulerOrder;
        if (axis === -1 || !finiteVector(rotation) || (order && rotation.some(Boolean) && order !== (globalThis.Format?.euler_order || 'ZYX'))) {
            adaptationError('INCOMPATIBLE_LOCAL_FRAME', '延展轴、局部旋转或欧拉角顺序与目标格式不兼容。', { segment: index + 1 });
        }
        const recordedSize = localSize(created[index])?.map(Math.abs) ?? params.targetSize;
        const overlap = Math.min(params.overlap ?? 0, params.maxOverlap ?? Infinity);
        const length = recordedSize ? recordedSize[axis] - overlap : params.length ?? Math.max(1, previousSize[axis]);
        const taper = params.taper ?? 1;
        const width = recordedSize?.[section[0]] ?? (params.width ?? previousSize[section[0]]) * taper;
        const thickness = recordedSize?.[section[1]] ?? (params.thickness ?? previousSize[section[1]]) * taper;
        if (![length, width, thickness, overlap].every(Number.isFinite) || length <= ADAPT_EPSILON || width < 0 || thickness < 0 || overlap < 0 ||
            !(previousSize[axis] > ADAPT_EPSILON) || (created[index] && created[index].parent !== source.parent)) {
            adaptationError('INCOMPATIBLE_SOURCE_STRUCTURE', '延展尺寸、重叠量或来源父骨骼不适合局部迁移。', { segment: index + 1 });
        }
        const vertex = params.vertex ?? params.corner ?? (index === 0 ? raw.vertex ?? raw.corner : undefined) ??
            (legacy ? params.anchor?.corner ?? params.selectedCorner : undefined);
        if (legacy && (vertex === undefined || params.extensionAxis === undefined || ![1, -1].includes(params.directionSign) ||
            (row.operation === 'kink_extrude' && !finiteVector(params.relativeRotation)))) {
            adaptationError('SOURCE_ANCHOR_UNRESOLVED', '旧版录制缺少明确的延展轴、角点或局部转角。', { segment: index + 1 });
        }
        const pivotMode = params.pivotMode ?? (legacy && params.anchor?.type === 'face_center' ? 'face_center' : undefined);
        const ratios = {
            length: length / previousSize[axis], overlap: overlap / previousSize[axis],
            width: previousSize[section[0]] > ADAPT_EPSILON ? width / previousSize[section[0]] : null,
            thickness: previousSize[section[1]] > ADAPT_EPSILON ? thickness / previousSize[section[1]] : null,
        };
        previousSize = recordedSize ?? previousSize.map((_, component) => component === axis ? length + overlap :
            component === section[0] ? width : thickness);
        previousAxis = axis;
        return { axis, section, length, width, thickness, overlap, ratios, rotation, direction, vertex, pivotMode, pivotEdge: params.pivotEdge,
            invert: params.invert, lockVertex: params.lockVertex };
    });
}

function localScale(sourceSize, targetSize) {
    if (!targetSize || targetSize.some((value, axis) => {
        const from = sourceSize[axis];
        return (Math.abs(from) <= ADAPT_EPSILON) !== (Math.abs(value) <= ADAPT_EPSILON) ||
            (Math.abs(from) > ADAPT_EPSILON && Math.sign(value) !== Math.sign(from));
    })) adaptationError('INCOMPATIBLE_TARGET_AXES', '目标的局部轴向或零厚度拓扑与示范不同。');
    const scales = sourceSize.map((value, axis) => Math.abs(value) <= ADAPT_EPSILON ? null : targetSize[axis] / value);
    const active = scales.filter(value => value !== null);
    if (active.length < 2 || active.some(value => !Number.isFinite(value)) || Math.max(...active) / Math.min(...active) > MAX_SHAPE_DISTORTION) {
        adaptationError('INCOMPATIBLE_TARGET_PROPORTIONS', '目标的各局部轴比例相差过大，无法可靠迁移。', { maxRelativeDistortion: MAX_SHAPE_DISTORTION, scales });
    }
    return scales;
}

function adaptedOperation(type, technique, target, scales, preserveAnchors) {
    if (type === 'resize_from_anchor') {
        const { axis, amountRatio, anchor } = technique;
        return { source: target.uuid, axis, amount: Math.abs(localSize(target)[axis]) * amountRatio,
            ...(preserveAnchors && { anchor }) };
    }
    const segments = technique.map(({ axis, section, length, width, thickness, overlap, rotation, direction, invert, vertex, pivotMode, pivotEdge, lockVertex }) => {
        const [widthAxis, thicknessAxis] = section;
        if ((scales[widthAxis] === null && width > ADAPT_EPSILON) || (scales[thicknessAxis] === null && thickness > ADAPT_EPSILON)) {
            adaptationError('INCOMPATIBLE_TARGET_SECTION', '零厚度局部轴上缺少可靠的截面缩放依据。');
        }
        return { axis, length: length * scales[axis], ...(width > ADAPT_EPSILON && { width: width * scales[widthAxis] }),
            ...(thickness > ADAPT_EPSILON && { thickness: thickness * scales[thicknessAxis] }),
            overlap: overlap * scales[axis], rotation, direction, invert,
            ...(preserveAnchors && { vertex, pivotMode, pivotEdge, lockVertex }) };
    });
    return { source: target.uuid, ...(type === 'create_bent_cube_chain' ? { segments } : segments[0]),
        inheritUVScale: false, uvLayout: 'share' };
}

function uvAdaptation(reference, shape) {
    const size = shape.to.map((to, axis) => Math.abs((to - shape.from[axis] + 2 * (shape.inflate ?? 0)) * (shape.stretch?.[axis] ?? 1)));
    return reference.faces.map(({ face, sample, role, physicalPixelsPerUnit, pixelSize, logicalStep, rotation }) => ({
        face, sample, role, rotation, logicalStep,
        physicalPixelsPerUnit: sample === 'pattern' ? physicalPixelsPerUnit : null,
        pixelSize: sample === 'solid' ? pixelSize : sample === 'pattern' ? UV_GEOMETRY_AXES[face].map((axis, i) =>
            size[axis] > ADAPT_EPSILON ? Math.max(1, Math.round(size[axis] * physicalPixelsPerUnit[i])) : null) : null,
    }));
}

function adaptationGeometry(target, type, params, plan, uvReference) {
    const sourceGeometry = geometryFor(target, { pose: 'edit' });
    let previous = sourceGeometry;
    const replacement = type === 'resize_from_anchor';
    const proposed = replacement ? plan.replacements : plan.candidates;
    const stepOperations = params.segments ?? [params];
    return proposed.map(({ spec }, index) => {
        const shape = replacement ? { from: target.from, to: target.to, origin: target.origin, rotation: target.rotation,
            inflate: target.inflate, stretch: target.stretch, rescale: target.rescale, mesh: target.mesh, ...spec } : spec;
        const next = geometryForSpec(shape, target.parent, { pose: 'edit' });
        const anchors = replacement ? previous.vertices.flatMap((point, i) => point.distanceTo(next.vertices[i]) <= ADAPT_EPSILON ?
            [{ vertex: `v${i}`, worldPosition: point.toArray() }] : []) : [{
            mode: stepOperations[index].pivotEdge !== undefined ? 'edge' : stepOperations[index].pivotMode ?? 'vertex',
            worldPosition: next.worldPivot.toArray(), axialOverlap: stepOperations[index].overlap,
            coincidentSourceVertices: previous.vertices.flatMap((point, i) => point.distanceTo(next.worldPivot) <= ADAPT_EPSILON ? [`v${i}`] : []),
            coincidentCreatedVertices: next.vertices.flatMap((point, i) => point.distanceTo(next.worldPivot) <= ADAPT_EPSILON ? [`v${i}`] : []),
        }];
        previous = next;
        return { index: index + 1, parent: target.parent?.uuid ?? null, name: shape.name ?? target.name,
            from: shape.from, to: shape.to, origin: shape.origin, rotation: shape.rotation, localDimensions: localSize(shape).map(Math.abs),
            worldVertices: next.vertices.map(point => point.toArray()), anchors,
            ...(uvReference && { uv: uvAdaptation(uvReference, shape) }) };
    });
}

function adaptKnowledge(input, schemas) {
    const { knowledgeId, step, targets, preserveAnchors = true, inheritUVDensity = true, includeChildren = true, views } = input;
    const state = checkProject({ ...input, modes: ['edit'] });
    const entry = lookup(knowledgeId);
    const provenance = { ...state, knowledgeId, knowledgeRevision: entry.revision, recordingId: entry.recordingId ?? null,
        sourceStatus: entry.status === 'author_verified' && !reviewedByAuthor(entry) ? 'experimental' : entry.status,
        status: 'inferred', authorReviewed: false, previewOnly: true, applied: false, scaleMode: 'relative', preserveAnchors };
    const report = (code, error, details) => ({ ok: false, compatible: false, ...provenance, code, error, ...(details && { details }) });
    if (input.previewOnly === false) return report('ADAPTATION_PREVIEW_ONLY', '知识迁移只提供局部几何预览，请审核后选择相应的建模操作。');
    if (entry.status === 'rejected') return report('KNOWLEDGE_REJECTED', '该知识条目已被作者否定。');
    let evidence, type, technique, sourceSize;
    try {
        evidence = sourceTechnique(entry, step);
        type = ADAPTABLE_OPERATIONS.get(evidence.row.operation);
        sourceSize = localSize(evidence.source);
        if (!sourceSize || sourceSize.filter(value => Math.abs(value) > ADAPT_EPSILON).length < 2) {
            adaptationError('INCOMPATIBLE_SOURCE_STRUCTURE', '来源缺少可验证的局部尺寸，或结构退化为线、点。');
        }
        const size = sourceSize.map(Math.abs);
        technique = type === 'resize_from_anchor' ? normalizeResize(evidence, size) : normalizeExtrusions(evidence, size, type);
    } catch (error) {
        if (!error.code && !entry.recordingId) throw error;
        return report(error.code ?? 'RECORDING_UNREADABLE', error.message, error.details);
    }
    const cubes = resolveCubes(targets, { includeChildren });
    if (!cubes.length) return report('NO_ADAPTATION_TARGETS', '没有找到用于迁移的目标方块。');
    if (cubes.length > 32) return report('TOO_MANY_ADAPTATION_TARGETS', '一次预览最多可分析 32 个目标方块。', { count: cubes.length });
    const uvReferences = inheritUVDensity ? sampleUvDensities(cubes) : [];
    const display = { replacements: [], candidates: [] };
    const results = cubes.map((cube, index) => {
        const target = { targetId: cube.uuid, name: cube.name, localDimensions: localSize(cube)?.map(Math.abs) };
        try {
            if (cube.locked) adaptationError('TARGET_LOCKED', '目标方块已锁定。');
            const scales = localScale(sourceSize, localSize(cube));
            const params = schemas.get(type).parse(adaptedOperation(type, technique, cube, scales, preserveAnchors));
            const { adaptationPreview: plan } = modelingPreparers[type](params);
            const uvReference = uvReferences[index];
            const shapes = adaptationGeometry(cube, type, params, plan, uvReference);
            display.replacements.push(...(plan.replacements ?? []));
            display.candidates.push(...(plan.candidates ?? []));
            const hasUsableSamples = uvReference?.faces.some(face => ['pattern', 'solid'].includes(face.sample));
            const uvPolicy = hasUsableSamples && type !== 'resize_from_anchor' ? {
                mode: 'inherit_author_style', reference: cube.uuid, independent: true, copyPixels: true, allowGrowth: false,
            } : undefined;
            const uv = uvReference ? { reference: cube.uuid, layoutStatus: 'unplanned', bodyDensity: uvReference.density, hasUsableSamples } : undefined;
            const operation = uvPolicy ? { ...params, uvLayout: 'independent', uvPolicy } : params;
            return { ...target, compatible: true, localScale: scales, operation: { type, ...operation }, shapes, uv };
        } catch (error) {
            return { ...target, compatible: false, code: error.code ?? 'INVALID_ADAPTATION_PARAMETERS', error: error.message, details: error.details };
        }
    });
    const compatible = results.every(item => item.compatible);
    const relativeParameters = type === 'resize_from_anchor' ? { ...technique, axis: `local_${LOCAL_AXES[technique.axis]}` } :
        technique.map(({ axis, section, ratios, rotation, direction, invert, vertex, pivotMode, pivotEdge }) => ({
            axis: `local_${LOCAL_AXES[axis]}`, sectionAxes: section.map(index => `local_${LOCAL_AXES[index]}`), ratios,
            rotation, direction, invert, anchor: { vertex, pivotMode: pivotEdge === undefined ? pivotMode ?? 'vertex' : 'edge', pivotEdge },
        }));
    const summary = { ok: compatible, compatible, ...provenance, step: evidence.row.step, operation: type, relativeParameters,
        source: { cubeId: evidence.sourceId, name: evidence.source.name, operation: evidence.row.operation,
            localDimensions: sourceSize.map(Math.abs) }, targets: results,
        ...(!compatible && { code: 'INCOMPATIBLE_ADAPTATION', error: '部分或全部目标无法使用这项局部技巧，请查看目标诊断。' }) };
    if (!compatible || !views?.length) return summary;
    try {
        const rendered = renderComponent(cubes, { views, width: 320, height: 320, compare: true, pose: 'edit' }, display);
        const images = rendered.images.map(({ image }) => ({ type: 'image', data: image.slice(image.indexOf(',') + 1), mimeType: 'image/png' }));
        return { content: [{ type: 'text', text: JSON.stringify({ ...summary, views: rendered.views }) }, ...images] };
    } catch (error) {
        return { ...summary, renderError: { code: error.code ?? 'ADAPTATION_RENDER_FAILED', message: error.message } };
    }
}

export function knowledgeTools(z) {
    const id = z.string().min(1);
    const category = z.string().min(1).max(120);
    const status = z.enum(STATUSES);
    const text = z.string().min(1);
    const textList = z.array(z.string()).max(100).optional();
    const image = z.object({ recordingId: id, file: text });
    const fields = {
        title: text, category, author: z.string().optional(), summary: z.string().optional(), tags: textList,
        applicableScenarios: textList, unsuitableScenarios: textList, prerequisites: textList, sourceStructure: z.unknown().optional(),
        operationSequence: z.array(z.unknown()).max(1000).optional(), vertexSelection: z.unknown().optional(),
        rotationParams: z.unknown().optional(), dimensionChanges: z.unknown().optional(), uvMethod: z.string().optional(),
        beforeImages: z.array(image).max(12).optional(), afterImages: z.array(image).max(12).optional(), mistakes: textList,
        repairs: textList, recordingId: id.nullable().optional(), originalNotes: z.string().optional(),
    };
    const page = { offset: z.number().int().min(0).optional(), limit: z.number().int().min(1).max(100).optional() };
    const expectedRevision = z.number().int().min(1).optional();
    const adaptationSchemas = new Map(modelingTools(z).filter(tool => [...ADAPTABLE_OPERATIONS.values()].includes(tool.name))
        .map(tool => [tool.name, tool.parameters]));
    const tool = (name, description, schema, execute) => ({ name: `knowledge_${name}`, description, parameters: z.object(schema), execute });
    return [
        tool('search', '按中文或英文关键词、分类和审核状态检索本地建模经验。默认隐藏已否定的条目。', {
            query: z.string().optional(), category: category.optional(), status: z.array(status).min(1).max(4).optional(), ...page,
        }, search),
        tool('get', '读取知识条目的作者原文、参数、审核历史及可选回放步骤。', { id, ...page, includeSteps: z.boolean().optional() }, get),
        tool('preview', '读取建模经验的操作前后截图及相关参数。', { id, step: z.number().int().min(1).optional(),
            limit: z.number().int().min(1).max(12).optional() }, preview),
        tool('adapt', '按录制或知识条目的局部尺寸比例预览单轴缩放、顶点延展及曲折链，报告锚点和不兼容目标。结果为推断。', {
            ...projectParameters(z), knowledgeId: id, step: z.number().int().min(1).optional(), targets: z.array(id).min(1).max(32),
            scaleMode: z.literal('relative').optional(), preserveAnchors: z.boolean().optional(), inheritUVDensity: z.boolean().optional(),
            includeChildren: z.boolean().optional(), previewOnly: z.boolean().optional(),
            views: z.array(z.enum(['front', 'back', 'left', 'right', 'top', 'bottom', 'iso_front_left', 'iso_front_right',
                'iso_bottom_left', 'isometric', 'north', 'south', 'west', 'east'])).min(1).max(4).optional(),
        }, args => adaptKnowledge(args, adaptationSchemas)),
        tool('replay', '在独立工程中回放关联的教学录制。步骤 0 为初始模型。', { id, step: z.number().int().min(0).optional(),
            action: z.enum(['seek', 'next', 'previous', 'play', 'pause']).optional(), speed: z.number().min(0.1).max(8).optional() }, replayKnowledge),
        tool('add', '新增试验或推断条目。可关联本地建模录制。', { ...fields, status: z.enum(['experimental', 'inferred']).optional() }, add),
        tool('update', '修改知识条目。已验证内容变更后自动回到试验状态。',
            { ...fields, title: text.optional(), category: category.optional(), id, expectedRevision }, update),
        tool('review', '记录审核来源及原始说明。作者认可或否定需要明确提供作者的确认。',
            { id, status, reviewer: text, reason: text, authorConfirmed: z.boolean().optional(), expectedRevision }, review),
    ];
}
