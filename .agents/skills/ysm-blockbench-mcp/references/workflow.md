# 操作与验收

## 只读定位与操作选择

- 用 `get_cube_geometry` 读取 `vertices[].world`、`worldPivot` 和 `parentChain`，用 `visualize_geometry` 对照局部轴与实际外表面。`v0` 到 `v7` 对应各方块自身的 `from` 和 `to`。用 `inspect_cube_relationships` 的 `sharedLowerCorners`、距离与交叠证据确认相接位置。动作中的几何和遮挡按当前视口姿态复核。
- 主体先稳定整体轮廓和连接，再处理包边、内衬和装饰。发片先确认发流和体积，衣片先确认外缘和层次。固定已接合处后再处理自由端，保留设计所需的留空及内部交叠。
- 单段顶点延展或连续折面可分别用 `adaptive_vertex_extrude` 或 `create_bent_cube_chain`。沿确认过的边加包边用 `create_edge_trim`，叠层用 `create_layered_cubes`。自由端调整可用 `resize_from_anchor`，先核对固定侧和局部轴。用 `mirror_component` 时检查镜像平面、左右父骨骼和 UV 策略。这些工具会写入模型，写前走工程守卫。
- 用 `inspect_silhouette`、`inspect_intersections`、`inspect_gaps`、`inspect_z_fighting` 定位轮廓突起、穿入、开缝和共面闪烁。支持时用 `preview_issue` 生成局部图，或按问题涉及的 UUID 缩小 `preview_component` 范围。像素拾取使用 `pick_geometry_from_preview` 和插件返回的 `previewId`，坐标基于指定视角的单张图。旧修订的拾取结果只用于解释对应的旧图。

## 镶嵌补块与多视角验证

1. 先识别已接合角和目标接缝，观察邻层、包边和其他可能遮挡的部件。确认留空会破坏预期外观时，再试独立长方体内嵌。
2. 用 `preview_component` 的 `captureBefore` 保存机位和 `beforeId`。显式以 `previewOnly: true` 调用 `fit_gap_cube`，保持本轮外部凸起、邻块穿入及轮廓保护约束。必要时用 `referenceFaces` 指定外表面。只有用户允许调整源块时才预览 `allowSourceResize`，核对固定角、源块与装饰的联动改动。
3. 核对 `selectedSeam`、`blockers`、`eligible`、`candidateId` 和候选图。结合外部凸起、可见开缝、可见重叠与邻块穿入判断。`gapCoverage` 表示采样覆盖，视觉验收还需真实渲染。`closestCandidate` 用作拒绝证据。遇到缺图、遮挡无法判断或形状突兀时暂停提交。用户明确要求试验其他约束时，在独立副本中保留试验与原约束各自的参数和证据。
4. 有修改授权且候选通过检查时，用 `apply_gap_candidate` 提交该候选。检查返回和实际工程中的新增、缩短与父骨骼。将新 UUID 和原目标一并传给 `preview_compare`，用基准机位复核。正背面看剪影与色块边界，左右侧看厚度与外露，斜上看外表面与交叠，斜下看透光、下角与底边。涉及活动部位时再检查相关姿态。
5. 报告工具执行、约束处理、几何验收、视觉验收与实际改动。说明受影响对象、视角和观察证据。工具按约束拒绝时可标 `EXPECTED_REJECTION`。看不到关键 PNG 时记录 `BLOCKED` 或 `REQUIRES_ARTIST_REVIEW`。

## UV 密度与贴图保护

- 用 `analyze_uv_density` 测量相邻主体或同类表面的横纵密度。需要比较布局风格且工具可用时加用 `analyze_uv_style`。区分逻辑 UV 和物理像素，`padding` 与分配 `region` 按物理像素理解。
- `assign_uv_inherit_density` 先以 `previewOnly: true` 查看分配方案。主体表面参考本工程的现有密度，需要独立绘制的部位保留独立空间。有意共享的纯色区域应明确记录。保留已画像素，贴图扩容须经用户授权。
- 写后用 `inspect_uv_quality` 和着色预览核对密度、拉伸、越界、意外重叠、串色及镜像区域。遇到 `UV_NO_SPACE` 或 `UV_PLAN_CONFLICT`，核对贴图绑定与区域后重新预览。

## 工程守卫与恢复

| 现象 | 处理 |
|---|---|
| 工具缺失、`NO_PROJECT`、`INVALID_MODE` | 核对连接的 Blockbench 实例和插件状态，刷新 `tools/list`。确认工程与模式后重新读取状态。可用时调用 `ysm_modeling_status` 辅助诊断。 |
| `PROJECT_CHANGED`、`REVISION_CONFLICT`、候选失效 | 停止写入。重新读取工程、目标 UUID、父骨骼和几何，重做受影响的基准与候选。旧候选的依据可能已变化。 |
| 写入超时或断线 | 有 `operationId` 时，先用 `get_model_operation_status` 查询并核对实际工程。`pending` 继续等待，`completed` 复核结果，`failed` 或 `no_change` 先查原因。`unknown` 时凭实际状态判断，无法确认则暂停。仅在确认属于同一次提交时用原工具、原 `operationId`、原 `expectedRevision` 与全部原参数重试。 |
| 基准、拾取图或问题 ID 失效 | 重新捕获预览或运行局部检查。写后丢失基准时保留现有证据，注明无法补做的同机位对照。 |

## 录制、回放与经验复用

- 获得用户的本地存储授权后，在获准使用的工程中用 `modeling_record_start` 开始，`modeling_record_mark` 记录关键步骤和判断依据，最后用 `modeling_record_stop` 和 `modeling_record_export` 收尾。作者标注、工具事件及由差异推断的内容各自注明来源。
- 在独立工程中按 `modeling_record_replay` 的实际 Schema 回放。`snapshot` 恢复检查点，适合观察历史状态。`native_delta` 应用原生 Undo 事务差异，适合验证记录的状态变更。`semantic` 依据有来源的工具参数重新执行，严格验证传 `fallback: "none"`，并逐步检查 `evidence.steps` 中的实际执行路径和结果。快照恢复与差异应用成功只证明对应的回放路径。回放后另查几何、UV 和可见效果。
- 用 `knowledge_search`、`knowledge_get` 和 `knowledge_preview` 查阅既有经验。跨模型先用 `knowledge_adapt` 预览适配，核对锚点、尺寸和 UV 条件。新条目按证据使用 `experimental` 或 `inferred`。`knowledge_review` 的 `authorConfirmed: true` 和 `author_verified` 需要可追溯的作者确认，知识条目的 `expectedRevision` 从 `knowledge_get` 取得。
