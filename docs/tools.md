# MCP 工具手册

[安装与连接](../README.md#安装) · [基础示范模型](../examples/README.md) · [Agent Skill](../.agents/skills/ysm-blockbench-mcp/SKILL.md)

通过兼容的 Blockbench MCP 宿主发现工具，并以服务端 `tools/list` 返回的 JSON Schema 核对参数。提交后的部件为 Blockbench 原生 Cube 或 Group。需要本地文件权限的录制和知识库工具会返回 `LOCAL_STORAGE_PERMISSION_REQUIRED`，在「工具 → YSM 建模教学录制」授权后即可重试。

## 0.4 工具与试用顺序

以下新写工具都独立调用，不是 `apply_model_operations` 的子操作。默认只预览，提交时显式传 `previewOnly:false`、`projectId`、`expectedRevision`。预览后不换工程、不改选区；用返回 UUID 固定目标。面绘和着色还须提供 `expectedTextureVersion`。贴图、几何和动作各自独立撤销。工具面板可直接编辑 JSON，查看预览后点应用按钮。

### 面绘及光影

1. `get_face_grid`：`{"target":"发片UUID","face":"north"}`。以面局部左上角为原点，按物理纹素输出 `width`、`height`、`rows`、`palette` 和 `textureVersion`，支持翻转与直角旋转；读取或出图最多 65536 格。
2. `paint_face_grid`：以下例子需要至少 4×3 的面。`x/y` 是局部起点，矩阵等宽，单字符对应 `#RRGGBB` 或 `#RRGGBBAA`。`.` 和 alpha=0 均跳过原像素，不是擦除。`visualize:true` 预览时返回 JSON 和按局部方向排列的前、后 PNG。

```json
{"target":"发片UUID","face":"north","x":0,"y":0,"rows":[".AA.","ABBA","..A."],"palette":{"A":"#E7DFF4","B":"#FFF9FC"},"visualize":true,"previewOnly":true}
```

3. `shade_model_base`：`{"targets":["Hair"],"faces":["north","east"],"light":[-1,2,-1],"levels":4,"strength":0.25}`。编辑姿态世界法线与指向光源的方向决定压暗档位（2–8 档），透明度不变。省略 targets 使用选区，全部需单独传 `all:true`。反复提交会叠加，不是环境遮蔽烘焙。
4. 检查 `changedPixels`。把同一范围的 `textureVersion` 作为 `expectedTextureVersion`，连同工程守卫提交，下一轮重新读取。非整纹素、动画图集、外链及分层写入、共享像素、锁定对象或冲突均不能强行覆盖；先检查 UV 或另存副本。

### 参考图与作者审查

- `set_model_reference`：`{"pickFile":true}` 由作者选择本地 PNG；或传 `dataUrl`（PNG data URL），不收路径或外链。静态 PNG ≤8 MiB、单边 ≤4096、总像素 ≤4194304。每工程一个掩膜，内存最多四份。`alphaThreshold` 默认 128；无透明背景时默认用左上角色，或指定 `background:"#FFFFFF"`、`backgroundTolerance:12`。浅色主体优先用透明背景。
- `compare_model_reference`：`{"targets":["Head"],"view":"front","pose":"edit","size":512}`。可传 `referenceId` 固定参考，省略目标时使用选区。`size` 64–1024；相机可传 `projection`、`fov`、`customView`。输入各自裁边后等比居中，`iou` 为交集/并集，红色缺失占参考面积、蓝色多出占模型面积。不能判断绝对位置、颜色、遮挡正确性或表情。`clear_model_reference` 传 `{}` 或指定 `referenceId` 清除当前工程参考。
- `request_model_review`：`{"title":"发型初审","question":"侧发与后脑轮廓是否合适？","targets":["Hair"],"views":["front","back","iso_front_right"]}`。1–32 个目标、最多 512 块、2–4 个不同视角。每次仅一张待审卡。`get_model_review` 传 `{"id":"返回的审查ID"}` 或 `{}` 查最近 20 条内存记录。仅当前修订的 `approved:true` 有效；`pending`、`closed`、`rework`、`expired`、`stale` 都不代表批准。待审十分钟到期，修改或换工程使批准失效。反馈不授予写入权限，审查不是安全隔离机制。

### 造型、骨架与基础动作

| 工具 | 预览示例 | 边界 |
|---|---|---|
| `create_hollow_shell` | `{"from":[-4,0,-4],"to":[4,8,4],"thickness":1,"openFaces":["north"]}` | 板件分轴裁切，留出空腔。可传 `parent`。 |
| `create_cube_array` | `{"source":"扣件UUID","count":4,"mode":"linear","step":[2,0,0]}` | count 含原件；`radial` 传 `center` 和 `axis`，绕父空间轴等分位置，朝向不变，共用源 UV。 |
| `create_grid_relief` | `{"origin":[0,0,0],"grid":[[1,1,0],[1,1,2]],"cellSize":0.5,"depth":0.25}` | 从左下沿 +X、+Y 排列，向 +Z 增厚。0 留空，1–8 为标记色；同色等宽连续行合并。 |
| `audit_ysm_rig` | `{"boneMap":{"body":"UpperBody"},"tolerance":0.5}` | 默认 Body、Head、LeftArm、RightArm、LeftLeg、RightLeg。检查编辑态枢轴到所属实体的世界距离；不检测运动穿模。 |
| `generate_ysm_motion` | `{"name":"animation.main.ys_idle","template":"idle","boneMap":{"body":"UpperBody","head":"Head"}}` | `walk` 显式映射 `leftArm/rightArm/leftLeg/rightLeg`，值为实际组名或 UUID。仅新建、不绑定 YSM 控制器，不修改其他动画。 |

空心壳和浮雕只是灰模，不写贴图。三种生成器每次新增上限 256 块。底层不替你判断艺术取舍，阵列不适合作为衣裙合片的替代。

### 精简响应

- `get_cube_geometry`：`{"ids":["方块UUID"],"vertexIds":["v0"],"space":"world","pose":"edit","includeInflate":false,"responseMode":"compact"}`。`vertexIds` 本身启用投影，不可同时请求 UV、边、面、法线或父变换。
- `trace_cube_links` 传 `responseMode:"compact"`，仅 `ready:true` 才返回 `linkTreeId`。`rotate_linked_cubes` 传 `linkTreeId` 代替 `links`，可同样选 compact，核对 `movedIds`、`maxVertexError` 和 `maxSeamError`。不兼用两种输入；容差必须一致。内存最多 32 棵，闲置 10 分钟、工程变化、切换或撤销后重新识别。
- `fit_gap_cube` 传 `responseMode:"compact"`，默认先不出图；可显式 `visualize:true`。用 `inspect_gap_candidate` 传 `{"candidateId":"候选ID"}` 看原方案与同机位图，`visualize:false` 只展开证据，不重新求解。被拒绝方案没有可用 ID，需看完整拒绝证据时用 standard。复查后再调用 `apply_gap_candidate`。默认标准响应保留。

## 稳定编号、修订号和事务

- 优先用 UUID。唯一名称在常用目标里也可使用。`v0` 到 `v7` 绑定方块自身的 `from`/`to`，编号位从低到高依次表示 X、Y、Z，0 表示 `from`。`e0` 到 `e3` 沿 X，`e4` 到 `e7` 沿 Y，`e8` 到 `e11` 沿 Z。面编号使用原生六方向名。
- `pose: "edit"` 读取静态编辑姿态，`"viewport"` 读取当前视口矩阵。矩阵是列主序的枢轴局部坐标到世界坐标。`original` 是旋转前的模型字段坐标，`local` 是枢轴相对坐标，`world` 是几何分析使用的世界位置，`viewport` 是原生网格实际位置。零厚度面可能有渲染偏移。
- 写前读取 `get_model_project_state`，把返回的 `projectId` 与 `revision` 作为 `projectId` 和 `expectedRevision` 发送。公共模型写入需要两个字段。预览工具在 `previewOnly: false` 提交时也需要。原生面板在发起写操作时读取当前工程。切换 tab 返回 `PROJECT_CHANGED`，撤销、重做或编辑引起的修订变化返回 `REVISION_CONFLICT`。候选另外会核对来源方块和附近结构。写操作可带 `operationId`。超时后用 `get_model_operation_status` 查状态。相同项目、同一标识和相同参数可重试，原先的 `expectedRevision` 也应保持相同。不同参数复用标识会返回 `OPERATION_ID_CONFLICT`。计数最多 128 项，保留 15 分钟，重载后清空。缓存过期时先查工程和实体再决定是否重试。
- `apply_model_operations` 从第一个操作开始校验实际依赖和执行。支持内联参数，也支持在 `args` 对象里传参数。`key` 可供后续步骤以 `{ "ref": "步骤标识", "path": "created.0.uuid" }` 引用。底层范围包括骨骼、大纲树、方块、UV 和贴图位图。操作失败会恢复事务前状态。新方块的 UUID 从实际结果读取。
- 结构化 JSON 和 PNG 可能位于同一个 MCP 响应的 `content`。预览的 PNG 是后续视觉判断的依据。对于检查输出，按 `confidence`、受影响视角和几何/像素证据决定是否处理。

## 空间关系、离屏检查与项目状态

| 工具 | 主要参数 | 调用参数示例 |
|---|---|---|
| `ysm_modeling_status` | 实际宿主和插件版本、注册数量、当前工程、录制权限、最近错误 | `{}` |
| `get_model_operation_status` | `projectId`、`operationId` | `{"projectId":"工程UUID","operationId":"提交编号"}` |
| `get_model_project_state` | 工程 UUID、修订号和模式 | `{}` |
| `get_cube_geometry` | `ids`、`space`、`pose`、`includeVertices`、`includeEdges`、`includeFaces`、`includeNormals`、`includeInflate`、`includeParentTransform`、`includeUV`、`precision`、`bounds`、`offset`、`limit`、`all` | `{"ids":["FrontFold","SideFold"],"space":"world","pose":"edit","includeEdges":true,"includeFaces":true,"includeNormals":true}` |
| `inspect_cube_relationships` | `ids`、`includeNearestVertices`、`includeNearestEdges`、`includeFaceDistances`、`includeIntersection`、`includeCoplanar`、`includeVisibility`、`coplanarTolerance`、`maxGap`、`views`、`visualize`、分页 | `{"ids":["FrontFold","SideFold"],"includeVisibility":true,"visualize":true}` |
| `visualize_geometry` | 与部件预览共用参数，`annotations` 指定单个方块的 `vertices`、`edges`、`faces`，也支持坐标轴、法线、测距或最近点 | `{"targets":["FrontFold"],"annotations":[{"cube":"FrontFold","vertices":["v0","v1"]}],"showNormals":false}` |
| `preview_component` | `targets`、`includeChildren`、`views`、`customView`、`cellSize`、`columns`、`padding`、`projection`、`contextMode`、`contextOpacity`、`highlight`、`wireframe`、`showPivot`、`showVertices`、`showEdges`、`background`、`captureBefore`、`framing`、`includeSingles` | `{"targets":["FrontFold","SideFold"],"views":["front","right","iso_front_left","custom"],"customView":{"direction":[-1,-0.65,1]},"contextMode":"ghost","captureBefore":true}` |
| `pick_geometry_from_preview` | 插件返回的 `previewId`、`view`、`pixel`、可选 `phase` 和 `radius`。原点为单视角图左上角 | `{"previewId":"预览ID","view":"iso_front_left","pixel":[216,345],"radius":6}` |
| `preview_issue` | 检查结果中的 `issueId`、`views`、`width`、`height`、`radius` | `{"issueId":"检查问题ID","width":768,"height":768}` |
| `preview_compare` | 传 `beforeId` 读取固定机位，也可传临时 `candidates` 或 `replacements`，用 `differences` 和 `differenceTolerance` 配置差异输出 | `{"targets":["FrontFold","SideFold"],"beforeId":"上次返回的 ID","differences":true}` |
| `cancel_model_inspection` | 活动工程 `projectId`、原检查调用的 `inspectionId`。可从第二个 MCP 客户端取消 | `{"projectId":"工程UUID","inspectionId":"scan-01"}` |
| `inspect_silhouette` | `ids`、`ignore`、`minFeature`、`views`、`visualize`、`includeHidden`、`pose`、分页 | `{"ids":["Skirt"],"minFeature":0.04,"ignore":["装饰骨骼UUID"],"visualize":true}` |
| `inspect_intersections` | `ids`、`ignore`、`tolerance`、`views`、`visualize`、分页 | `{"ids":["Skirt"],"views":["front","right"],"limit":20}` |
| `inspect_z_fighting` | `ids`、`coplanarTolerance`、`ignore`、`views`、分页 | `{"ids":["裙摆骨骼UUID"],"coplanarTolerance":0.012}` |
| `inspect_gaps` | `ids`、`maxGap`、`ignore`、`includeHidden`、`views`、分页 | `{"ids":["FrontFold","SideFold"],"maxGap":2,"visualize":true}` |

几何查询缺省以选区为范围。四种质量检查在未指定 `ids` 时检查当前工程。长扫描可带 `inspectionId`，通过 `cancel_model_inspection` 在分批过程中取消。`bounds` 接受世界坐标包围范围 `{ "min": [x,y,z], "max": [x,y,z] }`。前后对照可以传 `framing` 保持相同机位，按视角返回像素归属、轮廓增减、细轮廓和开缝证据。使用 `objectIds: true` 获取供拾取的 `previewId`。来源不明的截图需要重做插件取景。检查结果可用 `preview_issue` 生成带邻近结构的特写。

## 补块检查顺序

先获取源块实际下角和自由端。预览时选择 `surfaceMode: "visible_envelope"`，可用 `referenceFaces` 指定外表面。开启 `allowSourceResize` 后可评估非对称自由端，并检查 `sourceResizes` 和 `accessoryResizes`。`trimAmounts` 可指定两块的世界单位缩短量，适合验证单侧或作者给定的短缩。默认外部凸起上限仍为 `0.02`。`scoringMode` 改变评分偏好，显式硬约束继续生效。检查候选所用策略、外部凸起、内部交叠、受影响视角和余留问题，然后查看同机位图。正确拒绝与模型成功修复分别报告，`closestCandidate` 用于分析不合格方案。

## 共边识别与联动旋转

1. `trace_cube_links`：`{"root":"RootPiece","targets":["RootPiece","Mid","Tip"],"tolerance":0.00001}`。只在指定的 2–64 个方块内，按编辑姿态、不计 inflate 比较世界边两端（允许反序）。遇到多个完整共边、环路或不连通时，`ready:false`，检查 `conflicts` 和 `unreachable`，不会返回可误用的半棵树。共面贴合的方块可能有四条共边，请人工指定。
2. `rotate_linked_cubes`：把识别结果的 `links` 和 `tolerance` 原样带入。下面的边号只是示例。`hinge` 是第一个要移动的子块，`angle` 沿其父边起点到终点按右手定则旋转，单位为度。只移动该子树，选区以外的相邻物不会自动避让。先检查分支、方向和可见缝，再用同一工程和修订号提交 `previewOnly:false`。不属于批量子操作。

```json
{"links":[{"parent":"RootPiece","child":"Mid","parentEdge":"e8","childEdge":"e10"},{"parent":"Mid","child":"Tip","parentEdge":"e9","childEdge":"e11"}],"hinge":"Mid","angle":7.5,"visualize":true,"previewOnly":true}
```

## 镶嵌补块与 UV

`intent` 省略时沿用原搜索。`raised_pleat` 表示外提，`inset_join` 表示内沉，`offsetRange` 是世界单位的非负幅度 `[最小值,最大值]`，两端相等可指定单一幅度。`offsetNormal` 给出参考外向，`actualOffset` 是补面中心相对缝参考面的有符号偏移（外正内负），不是整块最大外凸。以 `maxExternalProtrusion`、接触和覆盖等硬约束决定能否提交；`candidateCount` 是上限，不保证凑满。


| 工具 | 主要参数 | 调用参数示例 |
|---|---|---|
| `fit_gap_cube` | `sources`、`anchors`、`mode`、`intent`、`offsetRange`、`surfaceMode`、`referenceFaces`、`preserveOuterContour`、`preferInset`、`targetInset`、`allowInternalOverlap`、`allowVisibleOverlap`、`maxExternalProtrusion`、`maxNeighborPenetration`、`allowSourceResize`、`allowAsymmetricTrim`、`syncTrims`、`trimAmounts`、`maxTrim`、`maxCubeCount`、`maxGap`、`minGapCoverage`、`preferredThickness`、`candidateRotation`、`scoringMode`、`authorTechniqueId`、`uvMode`、`candidateCount`、`previewOnly`、`views` | `{"sources":["FrontFold","SideFold"],"surfaceMode":"visible_envelope","allowInternalOverlap":true,"allowSourceResize":false,"maxExternalProtrusion":0.02,"candidateCount":3,"previewOnly":true}` |
| `apply_gap_candidate` | `candidateId`、`projectId`、`expectedRevision` | `{"candidateId":"候选ID","projectId":"工程UUID","expectedRevision":123}` |
| `discard_gap_candidate` | `candidateId`、`projectId`、`expectedRevision` | `{"candidateId":"候选ID"}` |
| `analyze_uv_density` | `targets`、`excludeDecorations`、`includeLogicalUV`、`includePhysicalPixels`、`groupByBone`、`includeFaces`、`densityTolerance`、分页 | `{"targets":["Head"],"includeFaces":true,"groupByBone":true,"excludeDecorations":true}` |
| `analyze_uv_style` | `targets`、`includeChildren`、`excludeDecorations`、分页。输出包含可复用的 `profile` | `{"targets":["RightSleeveTop","RightSleevePuff"]}` |
| `assign_uv_inherit_density` | `targets`、`reference`、`faces`、`mode`、`densityMode`、`independent`、`mirror`、`padding`、`allowAtlasGrowth`、`preserveExistingPixels`、`copyPixels`、`region`、`previewOnly` | `{"targets":["新发片UUID"],"reference":"参考发片UUID","mode":"per_face","densityMode":"inherit","independent":true,"padding":1,"allowAtlasGrowth":false,"preserveExistingPixels":true,"previewOnly":true}` |
| `inspect_uv_quality` | `targets`、`stretchTolerance`、`densityTolerance`、`intentionalSharedRegions`、`allowSolidColorSharing`、`padding`、分页 | `{"targets":["Head"],"allowSolidColorSharing":true,"limit":30}` |

`anchors` 元素形如 `{ "cube": "方块UUID", "type": "edge", "id": "e3" }`。`mode` 可选 `auto`、`single`、`double`、`lining`、`decorative`。默认保留源块并预览。关注 `status`、`selectedSeam`、`candidates`、`closestCandidate` 和 `reason`。候选评分反映有限采样处的覆盖、穿出和轮廓连续性，需要核对对照图，尤其是斜上和斜下视角。

UV 分析区分逻辑与物理坐标。`padding` 和 `region` 使用物理像素，`intentionalSharedRegions[].uv` 使用逻辑坐标。默认保留已画像素并避免无意重叠。`previewOnly: false` 提交 UV 计划。`independent: false` 共享参考区域，`mirror: true` 可横向镜像。启用 `allowAtlasGrowth` 才允许规划扩容。组合工具与密度继承可接受 `uvPolicy: {"mode":"inherit_author_style","reference":"参考UUID","profile":{},"independent":true,"copyPixels":true,"allowGrowth":false}`，其中 `profile` 可省略或使用 `analyze_uv_style` 的真实 `profile`。有限量化和花纹装饰策略随配置返回。贴图图层和未授权像素由分配器保护。

## 高级组合与批量写入

| 工具 | 主要参数 | 调用参数示例 |
|---|---|---|
| `resize_from_anchor` | `id` 或 `source`、`anchor`、`axis`、`amount`、`preserveUVScale` | `{"id":"FrontFold","anchor":{"type":"vertex","corner":[1,-1,-1]},"axis":"local_x","amount":-0.25,"preserveUVScale":true}` |
| `adaptive_vertex_extrude` | `source`、`vertex`、`axis`、`direction`、`length`、`width`、`thickness`、`rotation`、`taper`、`overlap`、`maxOverlap`、`lockVertex`、UV 选项 | `{"source":"发片UUID","vertex":"v1","axis":"local_x","length":1.5,"width":1.2,"rotation":[0,0,12],"lockVertex":true}` |
| `create_bent_cube_chain` | `source`、`vertex`、`segmentDefaults`、`segments`，每段同延展参数并支持 `uvDensity`、颜色、明暗开关 | `{"source":"发片UUID","vertex":"v1","segmentDefaults":{"axis":"local_x"},"segments":[{"length":1.5,"rotation":[0,0,8]},{"length":1,"width":1.0,"rotation":[0,0,14]}]}` |
| `create_edge_trim` | `targets`、`source`、`edge`、`edges`、`face`、`width`、`thickness`、`offset`、`layers`、UV 选项 | `{"source":"FrontFold","edges":["e0","e5"],"width":0.14,"thickness":0.08,"layers":[{"offset":0.05}]}` |
| `create_layered_cubes` | `targets`、`layers`、`normal`、`offset`、`scale`、`size`、`length`、`groupName`、逐方块 `adjustments`、材质和 UV 选项 | `{"targets":["Skirt"],"layers":[{"groupName":"Lining","normal":"north","offset":0.2,"scale":0.92}]}` |
| `mirror_component` | `targets`、`axis`、`plane`、`region`、`parent`、`parentMap`、UV 选项 | `{"targets":["RightSleeveTop","RightSleevePuff"],"axis":"x","plane":0,"parentMap":{"Rightarm":"Leftarm","RightForeArm":"LeftForeArm"}}` |
| `apply_model_operations` | `projectId`、`expectedRevision`、`undoLabel`、`operations`，每步 `type`、`key`、参数 | `{"undoLabel":"裙摆包边","operations":[{"type":"resize_from_anchor","id":"FrontFold","axis":"local_x","amount":-0.25},{"type":"create_edge_trim","source":"FrontFold","edge":"e0","width":0.12}]}` |

组合工具的 `uvLayout` 可选 `share` 和 `independent`，配合 `uvPadding`、`copyPixels` 和 `uvDensity`。`uvDensity` 使用每模型单位的物理像素，可为单值或横纵两值。镜像结果会检查原生角点，并报告对称误差。`apply_model_operations` 支持上述组合工具、`apply_gap_candidate`、`assign_uv_inherit_density` 和内置操作 `create_cube`、`update_cube`、`create_group`、`delete_node`、`reparent_node`。批量候选照常重验，前一步改动了候选的几何依据时整个批量会回滚。

## 教学录制与经验库

在作者认可的独立工程副本中，打开「YSM 建模教学录制」，开启步骤前后截图。手工选择方块、用顶点枢轴延展、调整旋转和自由端、创建补块、改 UV，撤销一个错误操作后重做正确步骤。添加一句教学标注，再停止录制并导出。核对 `native_event`、`custom_event`、`inferred_from_diff` 与作者原文的来源字段。以 `mode: "snapshot"` 查看历史状态，以 `mode: "semantic"` 检查可重建的操作。检查每一步回放证据，作者人工确认单独记录。

| 工具 | 主要参数 | 调用参数示例 |
|---|---|---|
| `modeling_record_start` | `title`、`author`、`scenario`、`screenshots`、`width`、`height`、`every`、`views`、`showGizmos`、`zoom` | `{"title":"裙体转角镶嵌","screenshots":"before_after","every":1,"views":["view","west"]}` |
| `modeling_record_pause` | 使用当前的录制 | `{}` |
| `modeling_record_resume` | 使用当前的录制 | `{}` |
| `modeling_record_mark` | `text`、`type`、`screenshot`、`views`、`attachToStep` | `{"text":"下角固定，自由端保留补形空间。","type":"technique","screenshot":true}` |
| `modeling_record_stop` | 完成并返回录制 ID | `{}` |
| `modeling_record_list` | `offset`、`limit` | `{"limit":10}` |
| `modeling_record_get` | `id`、`step`、`operations`、`screenshot`、分页 | `{"id":"录制ID","step":2,"operations":true,"screenshot":true}` |
| `modeling_record_replay` | `id`、`step`、`action`、`speed`、`mode`、`fallback` | `{"id":"录制ID","step":2,"action":"seek"}` |
| `modeling_record_export` | `id`、`format` 可为 `directory`、`json`、`markdown` | `{"id":"录制ID","format":"markdown"}` |
| `knowledge_search` | `query`、`category`、`status`、分页 | `{"query":"裙体 转角 镶嵌","category":"clothing/skirt","status":["author_verified","experimental"]}` |
| `knowledge_get` | `id`、`includeSteps`、分页 | `{"id":"知识ID","includeSteps":true}` |
| `knowledge_preview` | `id`、`step`、`limit` | `{"id":"知识ID","step":2}` |
| `knowledge_replay` | `id`、`step`、`action`、`speed` | `{"id":"知识ID","step":1}` |
| `knowledge_add` | `title`、`category`、`author`、`summary`、`tags`、`applicableScenarios`、`unsuitableScenarios`、`prerequisites`、`sourceStructure`、`operationSequence`、`vertexSelection`、`rotationParams`、`dimensionChanges`、`uvMethod`、`beforeImages`、`afterImages`、`mistakes`、`repairs`、`recordingId`、`originalNotes`、`status` | `{"title":"裙体外角补块试作","category":"clothing/skirt","status":"experimental","recordingId":"录制ID"}` |
| `knowledge_update` | `id`、`expectedRevision`、需要修改的知识字段 | `{"id":"知识ID","summary":"仍需复核斜下方轮廓"}` |
| `knowledge_adapt` | `knowledgeId`、`targets`、`scaleMode`、`preserveAnchors`、`inheritUVDensity`、`previewOnly` | `{"knowledgeId":"知识ID","targets":["目标UUID"],"scaleMode":"relative","previewOnly":true}` |
| `knowledge_review` | `id`、`status`、`reviewer`、`reason`、`authorConfirmed`、`expectedRevision` | `{"id":"知识ID","status":"experimental","reviewer":"记录者","reason":"样件完成，等待作者批改。"}` |

录制以 Undo 提交为主要边界。导出的原始操作包含撤销、重做等历史，`steps.json` 给出最终有效路径。快照按步回放，`step: 0` 是初始模型。支持 `seek`、`next`、`previous`、`play` 和 `pause`。标记的原文进入 `annotations.json` 和 Markdown。知识条目可为 `author_verified`、`experimental`、`inferred`、`rejected`。只有确有作者确认时才使用 `authorConfirmed: true` 提交相应审核。知识条目自身的 `expectedRevision` 来自 `knowledge_get`。`knowledge_adapt` 只预演匹配的局部缩放、顶点延展和曲折链参数。查看固定点、尺寸比例、目标 UV 建议及不适配原因。`native_delta` 从原始事务差异恢复，`semantic` 根据有来源证据的 YSM 参数重新执行；两者的报告分别记录执行方法。

## 验证示例

在独立模型副本中运行 [公开示范](../examples/README.md)。使用 Undo 和实际渲染分别核对提交、纹理与轮廓。自动化验证的入口见 [构建与测试](../README.md#构建与测试)。
