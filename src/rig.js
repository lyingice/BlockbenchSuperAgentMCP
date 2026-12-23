import {geometryForSpec, modelError, parentMatrix} from './geometry.js';
import {checkProject, projectParameters, projectState} from './transaction.js';

const defaults = {body: 'Body', head: 'Head', leftArm: 'LeftArm', rightArm: 'RightArm', leftLeg: 'LeftLeg', rightLeg: 'RightLeg'};
const pose = {pose: 'edit', includeInflate: true};

function resolveRoles(map) {
    const bones = new Map();
    const issues = [];
    for (const [role, target] of Object.entries(map)) {
        const byId = Group.all.find(group => group.uuid === target);
        const matches = byId ? [byId] : Group.all.filter(group => group.name === target);
        if (!matches.length) {
            issues.push({code: 'MISSING_BONE', role, target, suggestion: '检查骨名大小写，或在 boneMap 中指定现有组 UUID。'});
            continue;
        }
        const bone = matches[0];
        const duplicates = Group.all.filter(group => group.name.toLowerCase() === bone.name.toLowerCase());
        if (duplicates.length > 1) {
            issues.push({code: 'AMBIGUOUS_BONE', role, target, candidates: duplicates.map(group => group.uuid),
                suggestion: '动画导出按名称绑定，请确保骨名忽略大小写后仍唯一。'});
            if (!byId) continue;
        }
        if (bones.has(bone)) {
            issues.push({code: 'REUSED_BONE', role, target, otherRole: bones.get(bone), suggestion: '不同角色应映射至不同组。'});
            continue;
        }
        bones.set(bone, role);
    }
    return {bones, issues};
}

function closestPoint(cube, pivot) {
    const {vertices, localVertices, matrix, faces, rank} = geometryForSpec(cube, cube.parent, pose);
    if (rank < 2 || !matrix.determinant()) return;
    const local = pivot.clone().applyMatrix4(matrix.clone().invert());
    if (new THREE.Box3().setFromPoints(localVertices).containsPoint(local)) return pivot.clone();
    // 非均匀缩放叠加旋转会产生剪切，不能用世界 AABB 或局部钳位代替真实距离。
    let nearest;
    for (const face of faces) {
        if (!face.area) continue;
        const [a, b, c, d] = face.vertices.map(index => vertices[index]);
        for (const triangle of [new THREE.Triangle(a, b, d), new THREE.Triangle(b, c, d)]) {
            const point = triangle.closestPointToPoint(pivot, new THREE.Vector3());
            if (!nearest || point.distanceToSquared(pivot) < nearest.distanceToSquared(pivot)) nearest = point;
        }
    }
    return nearest;
}

function audit({boneMap, tolerance = 0.5, ...guard}) {
    const state = checkProject(guard);
    if (!Format.bone_rig) throw modelError('UNSUPPORTED_RIG', '当前格式不支持骨架。');
    const {bones, issues} = resolveRoles({...defaults, ...boneMap});
    const joints = [];
    for (const [group, role] of bones) {
        const pivot = new THREE.Vector3().setFromMatrixPosition(parentMatrix(group, pose));
        const joint = {role, name: group.name, uuid: group.uuid, parent: group.parent?.uuid ?? null,
            worldPivot: pivot.toArray(), sampledCubes: 0, nearest: null};
        joints.push(joint);
        if (!joint.worldPivot.every(Number.isFinite)) throw modelError('INVALID_PIVOT', '骨骼枢轴坐标无效。', {role, uuid: group.uuid});
        function visit(node) {
            if (node instanceof Group) {
                if (!bones.has(node)) node.children.forEach(visit);
                return;
            }
            if (!(node instanceof Cube)) return;
            const point = closestPoint(node, pivot);
            if (!point) return;
            joint.sampledCubes++;
            const distance = point.distanceTo(pivot);
            if (!joint.nearest || distance < joint.nearest.distance) {
                joint.nearest = {cube: node.uuid, name: node.name, worldPoint: point.toArray(), distance};
            }
        }
        group.children.forEach(visit);
        if (!joint.nearest) {
            issues.push({code: 'NO_CUBE_EVIDENCE', role, uuid: group.uuid, suggestion: '该组无可测方块；控制骨或网格组需人工复核。'});
        } else if (joint.nearest.distance > tolerance + 1e-8) {
            issues.push({code: 'PIVOT_OFFSET', role, uuid: group.uuid, distance: joint.nearest.distance, tolerance,
                suggestion: '检查枢轴与最近方块的世界坐标；若为有意外置的旋转中心，可忽略。'});
        }
    }
    return {...state, pose: 'edit', tolerance, joints, issues,
        scope: '编辑姿态下枢轴到本组及子组方块实体的最短世界距离（含膨胀，排除其他已映射骨骼子树）；非动画碰撞检测。'};
}

const templates = {
    idle: {length: 3, rotations: {
        body: [[0,0,0], [-1,0,0], [-2,0,0], [-1,0,0], [0,0,0]],
        head: [[0,0,0], [0,1,0], [1.5,0,0], [1,-1,0], [0,0,0]],
    }},
    walk: {length: 1, rotations: {
        leftArm: [[-22,0,2], [0,0,3], [22,0,2], [0,0,3], [-22,0,2]],
        rightArm: [[22,0,-2], [0,0,-3], [-22,0,-2], [0,0,-3], [22,0,-2]],
        leftLeg: [[28,0,0], [0,0,0], [-28,0,0], [0,0,0], [28,0,0]],
        rightLeg: [[-28,0,0], [0,0,0], [28,0,0], [0,0,0], [-28,0,0]],
    }},
};

function commit(plan, bones, state) {
    const project = Project;
    const undo = Undo;
    const animations = Animator.animations;
    if (undo.current_save || globalThis.Transformer?.dragging || globalThis.Painter?.painting) {
        throw modelError('EDIT_IN_PROGRESS', '请先结束当前编辑。');
    }
    if (!Format.animation_mode) throw modelError('UNSUPPORTED_ANIMATION', '当前格式不支持动画。');
    const animation = new Animation({name: plan.name, loop: plan.loop, length: plan.length});
    for (const bone of bones.keys()) {
        const animator = animation.getBoneAnimator(bone);
        for (const {time, rotation: [x,y,z]} of plan.tracks.find(track => track.uuid === bone.uuid).frames) {
            if (!animator?.addKeyframe({channel: 'rotation', time, interpolation: 'linear', data_points: [{x,y,z}]})) {
                throw modelError('KEYFRAME_FAILED', `无法创建 ${bone.name} 旋转帧。`);
            }
        }
    }
    const history = undo.history.slice();
    const index = undo.index;
    const saved = project.saved;
    const guard = {projectId: state.projectId, expectedRevision: state.revision};
    checkProject(guard);
    try {
        undo.initEdit({animations: []});
        checkProject(guard);
        animation.add(false);
        checkProject(guard);
        if (!animations.includes(animation) || animation.name !== plan.name) {
            throw modelError('ANIMATION_ADD_FAILED', '原生动画未按指定名称加入工程。');
        }
        if (!undo.finishEdit('Generate YSM motion', {animations: [animation]})) {
            throw modelError('UNDO_COMMIT_FAILED', 'Blockbench 未生成动画撤销记录。');
        }
    } catch (error) {
        // before 为空，cancelEdit(true) 无法识别新对象；只从原工程移除本次新增实例。
        const position = animations.indexOf(animation);
        if (position !== -1) animations.splice(position, 1);
        undo.history.splice(0, undo.history.length, ...history);
        undo.index = index;
        project.saved = saved;
        if (undo.current_save) undo.cancelEdit(false);
        throw error;
    }
    return animation.uuid;
}

function generate({template, name, boneMap, previewOnly = true, projectId, expectedRevision}) {
    if (!previewOnly && (!projectId || expectedRevision === undefined)) {
        throw modelError('PROJECT_GUARD_REQUIRED', '提交需要 projectId 和 expectedRevision。');
    }
    const state = checkProject({projectId, expectedRevision, modes: ['edit', 'animate']});
    const {length, rotations} = templates[template];
    const roles = Object.keys(rotations);
    const missing = roles.filter(role => !boneMap[role]);
    if (missing.length) throw modelError('MISSING_MAPPING', '请显式填写模板所需骨名。', {missing});
    const {bones, issues} = resolveRoles(Object.fromEntries(roles.map(role => [role, boneMap[role]])));
    if (issues.length) throw modelError(issues[0].code, '骨骼映射不可用。', issues);
    if (Animator.animations.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        throw modelError('ANIMATION_EXISTS', '已有同名动画，请使用新名称。', {name});
    }
    const tracks = Array.from(bones, ([bone, role]) => {
        for (let node = bone; node instanceof Group; node = node.parent) {
            if (node.locked) throw modelError('TARGET_LOCKED', `${node.name} 已锁定。`);
        }
        const values = rotations[role];
        return {role, uuid: bone.uuid, name: bone.name, frames: values.map((rotation, i) => ({
            time: length * i / (values.length - 1), rotation: [...rotation],
        }))};
    });
    const animation = {name, template, length, loop: 'loop', tracks};
    if (!previewOnly) animation.uuid = commit(animation, bones, state);
    return {...projectState(), applied: !previewOnly, previewOnly, animation};
}

export function rigTools(z) {
    const boneMap = z.object(Object.fromEntries(Object.keys(defaults).map(role => [role, z.string().min(1).optional()]))).strict();
    return [{name: 'audit_ysm_rig', description: '按角色映射检查骨组缺失、重名及旋转后枢轴偏移。默认 Body/Head/LeftArm/RightArm/LeftLeg/RightLeg，可覆盖为准确组名或 UUID。',
        parameters: z.object({...projectParameters(z), boneMap: boneMap.optional(), tolerance: z.number().finite().nonnegative().optional()}), execute: audit},
    {name: 'generate_ysm_motion', description: '生成独立循环动作，默认仅预览时间（秒）与局部旋转（度）。idle 显式映射 body/head，walk 映射 leftArm/rightArm/leftLeg/rightLeg，使用组名或 UUID。提交需要工程修订号，不覆盖已有动作。',
        parameters: z.object({...projectParameters(z), name: z.string().trim().min(1).max(128), template: z.enum(['idle', 'walk']),
            boneMap, previewOnly: z.boolean().default(true)}), execute: generate}];
}
