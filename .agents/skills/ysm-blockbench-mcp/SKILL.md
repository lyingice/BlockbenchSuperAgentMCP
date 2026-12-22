---
name: ysm-blockbench-mcp
description: 使用 Blockbench 的 YSM MCP 检查、预览和编辑原生长方体模型。遇到转角接缝、镶嵌补块、顶点枢轴、曲折延展、包边、镜像、UV 密度、多视角验收或录制回放时，使用本技能选择工具、核对工程守卫并判断结果。
---

# Blockbench YSM 建模

1. 确认目标工程、用户意图和允许的修改范围。通过 MCP `tools/list` 核对工具及 `inputSchema`，调用 `get_model_project_state` 获取 `projectId`、`revision` 和当前模式。几何编辑使用 Edit。用 UUID 锁定目标、相邻块和父骨骼。
2. 调用 `get_cube_geometry` 与 `inspect_cube_relationships` 读取实际几何和接触证据。核对静态锚点时使用 `space: "world"`、`pose: "edit"` 和 `includeInflate: false` 查询方块几何。在判断接缝前区分已接合的角、待处理的自由端和有意留空。
3. 写前用 `preview_component` 保存同机位基准。支持预览的工具显式传 `previewOnly: true`。直接写入的操作先在获准使用的独立副本上验证局部样件。补块候选必须满足硬约束，并经可判读的多视角图确认。`constraints_unsatisfied`、`no_seam_evidence` 或缺少关键图像时暂停提交，保留拒绝证据和原约束。
4. 写入使用刚读取的 `projectId` 和 `expectedRevision`，按 Schema 使用 `operationId`。工程切换、修订冲突或写入超时后先查状态和实体，再决定如何继续。写后读取实际新增或修改对象的 UUID，用 `preview_compare` 对照同机位，复核锚点、外轮廓、UV、镜像和相关关节姿态。
5. 分别记录工具执行、约束处理、几何验收与视觉验收。正确拒绝是约束处理的结果。图像或遮挡影响判断时写明缺口。只有取得可追溯的作者确认才设置 `author_verified`。

## 0.3 局部造型

- 改发束中段：先把固定根和允许移动的方块列给 `trace_cube_links`，检查 `ready` 和每条边；断开、多边或成环时缩小范围或人工指定。将 `links` 与同一 `tolerance` 交给 `rotate_linked_cubes`，以 `hinge` 指定开始转动的子块，用小角度和 `visualize: true` 预览。核对移动名单和相邻发束，不把未选块当成自动联动。显式提交才传 `previewOnly: false`。
- 裙摆补形：先判别是亮褶 `raised_pleat` 还是收口 `inset_join`，再给 `fit_gap_cube` 传 `intent` 与正幅度 `offsetRange`。核对 `offsetNormal`、`actualOffset`、可见残缝、最大外凸和多视图，不通过就换参照面或重排源片。不要为得到候选擅自放宽硬上限。

## 延伸阅读

- 需要选择建模操作、处理失败、分配 UV 或核对回放证据时，查看[操作与验收](references/workflow.md)。
- 安装与项目入口见仓库根目录的 README。调用参数以当前工具 Schema 为准，可对照公开工具手册。合成示范集中在公开示例目录。[仓库根目录](../../../) · [工具手册](../../../docs/tools.md) · [公开示例](../../../examples/)
