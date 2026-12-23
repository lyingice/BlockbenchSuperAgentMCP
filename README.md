<div align="center">
  <img src="assets/icon.png" width="168" alt="BlockbenchSuperAgentMCP 图标：紫绿等距方块、跨缝补块与 Agent 星芒" />
  <h1>BlockbenchSuperAgentMCP</h1>
  <p><strong>让语言模型看懂结构、留出空隙、补出自然轮廓。</strong></p>
  <p>面向 Blockbench 的原生长方体建模副驾：从世界坐标、镶嵌补块与多视角视觉验收，到本地教学录制、经验复用和 Agent Skill。</p>
  <p>
    <a href="dist/ysm_modeling.js"><img alt="release v0.4.0" src="https://img.shields.io/badge/release-v0.4.0-7c3aed?style=flat-square&logo=github&logoColor=white" /></a>
    <a href="https://github.com/lyingice/BlockbenchSuperAgentMCP/actions/workflows/test.yml"><img alt="Tests passing" src="https://github.com/lyingice/BlockbenchSuperAgentMCP/actions/workflows/test.yml/badge.svg?branch=main" /></a>
    <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/github/license/lyingice/BlockbenchSuperAgentMCP?style=flat-square&color=22c55e" /></a>
    <img alt="62 MCP tools" src="https://img.shields.io/badge/MCP-62_tools-06b6d4?style=flat-square" />
    <img alt="Blockbench 5.2+" src="https://img.shields.io/badge/Blockbench-5.2%2B-10b981?style=flat-square" />
  </p>
  <p>
    <a href="#快速安装"><strong>快速安装</strong></a> ·
    <a href="docs/tools.md"><strong>工具手册</strong></a> ·
    <a href="examples/README.md"><strong>示范模型</strong></a> ·
    <a href=".agents/skills/ysm-blockbench-mcp/SKILL.md"><strong>Agent Skill</strong></a>
  </p>
</div>

**BlockbenchSuperAgentMCP 不是只会“加个方块”的接口。** 它把真实世界坐标、共用下角、自由端、接缝与遮挡关系交给语言模型，同时提供候选补块、固定机位前后图、受保护的工程写入和原生撤销。模型先看懂结构，再预览尝试、检查画面，最后才决定是否落地——每一步都有证据，也能回到原状。

当前版本 `v0.4.0` 提供 **62 个结构化 MCP 工具**，覆盖几何分析、智能镶嵌、视觉验收、UV、教学录制、知识库与批量建模。提交出的部件始终是可继续编辑的 Blockbench 原生 `Cube` 和 `Group`，既服务普通语言模型，也服务正在使用 Blockbench 的建模师。

## 0.4：画单面、对轮廓、交给作者确认

| 操作 | 入口与验收 |
|---|---|
| 面像素绘制 | 选中方块 → 工具 → YSM 面像素绘制。读取 `north` 或指定面，点「编辑此面矩阵」，改字符和颜色，执行预览，看前后图后再写入。版本变更或纹素被共享时拒绝覆盖。 |
| 参考图对照 | 选择待比较的部件 → 工具 → YSM 参考图对照 → 执行。选择一张同角度透明 PNG，载入对比参数后执行。灰色重合、红色缺失、蓝色多出；IoU 不代表审美质量。 |
| 作者审查 | `request_model_review` 显示 2–4 个视角，作者在 Blockbench 选择批准或返工。`get_model_review` 读取修订、状态及反馈。非强制流程，不会自动发布或写入知识库。 |
| 骨架与动作 | `audit_ysm_rig` 提示缺组、重名与枢轴偏离。`generate_ysm_motion` 预览待机或步行帧表，再新建独立动作；不覆盖现有动作。 |
| 辅助造型 | 空心壳、方块阵列、合并同色格的矩阵浮雕。先读尺寸预案，再创建可编辑方块。 |
| 按需读取 | 单点坐标、共边树句柄、补形摘要与原候选按需出图。运行 `node scripts/bench-compact.mjs` 比较合成样本的 JSON 字节数，不等于实际 Token 或费用。 |

详见[0.4 工具参数](docs/tools.md#04-工具与试用顺序)。设计参考 [Blockbench MCP Pro](https://github.com/AnNingUI/blockbench-mcp-pro) 的面绘、轮廓与审图工作流；本插件在原有事务和视口上独立实现，无需安装另一套服务器。

## 0.3：改一折，带动一支

- **共边联动**：在编辑模式中选择同一束的方块，打开「工具 → YSM 共边联动」。核对 JSON 里的 `root` 是要固定的根块，执行识别。选择分支起点，载入参数，调整 `angle` 后再执行以预览。确认后点击应用；一次原生撤销恢复整支。关系仅用于本次操作，不往模型写入约束。
- **按意图补形**：在「YSM 镶嵌补块」启用滑块，选择外提亮褶或内沉收口，比较有编号的候选和实际偏移。默认外凸上限仍是 `0.02`；想要更强的亮褶时，必须自行评估并明确设置上限。偏移不是最大外凸，不能据此断定没有穿模。

## 核心能力

| 能力 | 它解决什么问题 |
|---|---|
| **智能镶嵌** | 按可见外包络估算外凸、可见重叠与剩余缝面积；识别已接合下角，只缩短合理的自由端，支持非对称短缩、同步包边、局部旋转、单块内缩、双折面与多段补形。默认外凸上限保持 `0.02`。 |
| **多视角视觉验收** | Object ID 像素拾取可定位到具体 Cube、骨骼、面和世界顶点；固定机位差异图、异常特写与检测结果绑定，让模型能根据真实渲染继续修正，而不是只看坐标数字。 |
| **工程守卫与原生事务** | 写入校验 `projectId` 与 `expectedRevision`；`operationId` 支持幂等重试与状态查询。失败自动回滚，提交只留下可撤销的原生日志，候选、贴图和附近结构都有保护。 |
| **教学录制与回放** | 在 Blockbench 界面中直接录制建模过程、操作前后截图与作者标注。区分真实工具事件、原生 Undo 差异和快照三种回放路径，并可把学到的局部比例、方向与枢轴适配到新结构。 |
| **UV 风格与经验库** | 从真实贴图采样密度、共享方式、色阶和保护图层，生成可复用风格配置；组合建模可继承 UV 策略，同时避免覆盖已绘像素和未分配区域。 |
| **对语言模型友好** | 结构化的几何、约束、像素证据和可回放教学数据，配合项目内 [Agent Skill](.agents/skills/ysm-blockbench-mcp/SKILL.md)，让普通模型也能按“定位 → 预览 → 审图 → 提交 → 撤销”的流程工作。 |

## ASTRA 6.3 历史评分（截至 v0.3.0）

综合评价从 **50 分**升至 **86 分**，再到 **91 分**。相较原始 MCP，v0.3.0 的综合估分增加 **41 分（+82.0%）**。0.3 迭代加分最多的是艺术性补形（+8 分）和复杂方块组合（+6 分）。

> **评分口径**：以下为开发讨论中的 AI 主观估分，v0.3.0 为试用阶段预估。综合评价独立给出，不是分项平均值。百分比只表示评分变化，不代表建模速度、成品质量或测试通过率的实测提升。

| 能力维度 | 原始 MCP | v0.2.0 | v0.3.0 | 原始 → 0.2 | 0.2 → 0.3 | 累计提升 |
|---|---:|---:|---:|---:|---:|---:|
| 基础建模 | 85 | 95 | 95 | +11.8% | 0.0% | +11.8% |
| 空间理解 | 45 | 96 | 97 | +113.3% | +1.0% | +115.6% |
| 复杂方块组合 | 50 | 90 | **96** | +80.0% | +6.7% | +92.0% |
| 艺术性补形 | 30 | 83 | **91** | +176.7% | +9.6% | +203.3% |
| 自主视觉检查 | 55 | 95 | 96 | +72.7% | +1.1% | +74.5% |
| 作者技巧学习 | 15 | 80 | 80 | +433.3% | 0.0% | +433.3% |
| 操作安全性 | 55 | 93 | 95 | +69.1% | +2.2% | +72.7% |
| 普通模型可用性 | 40 | 85 | 90 | +112.5% | +5.9% | +125.0% |
| **综合评价** | **50** | **86** | **91** | **+72.0%** | **+5.8%** | **+82.0%** |

相对提升 =（新评分 − 基准评分）÷ 基准评分 × 100%，保留一位小数。累计提升以原始 MCP 为基准，不直接相加两段涨幅。低基准分会放大百分比，例如作者技巧学习从 15 分升至 80 分，涨幅为 433.3%，但 0.3 迭代并未加分。

[查看 v0.2.0 历史评分图](assets/astra-6.3-scorecard.png)

## 一次完整的建模闭环

1. **读懂工程**：`get_model_project_state` 获取工程 UUID、修订号和模式；`get_cube_geometry` 与 `inspect_cube_relationships` 读实际世界坐标、共用下角、自由端和局部轴向。
2. **预览候选**：用 `fit_gap_cube` 在虚拟场景试算补块，配合 `preview_component` 保存同机位基准，检查正面、侧面、斜上与斜下轮廓。
3. **审图提交**：约束、候选图与固定点都通过后，用 `apply_gap_candidate` 和当前修订提交；随后用 `preview_compare`、几何复查及一次原生 Undo 核对。
4. **回放复用**：开启教学录制保存操作、截图与标注；用录制证据回看步骤，或通过知识库把作者工艺适配到新的结构。

## 快速安装

1. 在 Blockbench 桌面版安装并启动 [Blockbench MCP Server](https://github.com/jasonjgardner/blockbench-mcp-plugin)。v0.2.0 已验证的宿主组合为 Blockbench `5.2.4` 和 MCP Server `1.10.1`。
2. 下载 [dist/ysm_modeling.js](dist/ysm_modeling.js)。在 Blockbench 中打开「文件 → 插件 → 从文件加载插件」，选取本地的 `ysm_modeling.js`。插件在界面中显示为「YSM 建模助手」。
3. 在 MCP 客户端添加 Streamable HTTP 地址 `http://127.0.0.1:3000/bb-mcp`。如果宿主使用其他端口，填入 Blockbench 状态栏显示的地址。用新的工具列表调用 `ysm_modeling_status({})`，核对 `pluginVersion`、`registeredToolCount` 与当前工程。
4. 录制和知识库首次使用时，在「工具 → YSM 建模教学录制」中点「授权本地存储」。录制、截图和知识库保存在 Blockbench 用户数据目录的 `ysm-modeling` 下。

如果客户端未发现工具，先在同一个 Blockbench 实例检查「工具 → YSM 插件状态」，核对 MCP 地址后刷新 `tools/list`。宿主重启后客户端需要重新握手。

## 第一次练习

1. 下载并复制一份 [基础示范模型](examples/README.md)，在 Blockbench 中打开副本。
2. 调用 `get_model_project_state` 取得工程 UUID 和修订号，再用 `get_cube_geometry` 查询尺寸、世界坐标和固定点。
3. 用 `fit_gap_cube` 预览候选，并核对正常图与诊断图。遇到超限、残缝或轮廓异常，可以保留预览供复查。
4. 选定方案后，用 `apply_gap_candidate` 提交候选 ID，带上对应的 `projectId` 和 `expectedRevision`。查看同机位结果，再尝试一次原生 Undo。

[完整工具手册](docs/tools.md) · [Agent Skill](.agents/skills/ysm-blockbench-mcp/SKILL.md)

## 构建与测试

在仓库根目录使用 Node.js 22 或更新版本运行：

```sh
npm ci
npm test
npm run build
```

发布文件为 `dist/ysm_modeling.js`，插件 ID 为 `ysm_modeling`。常规测试覆盖几何、事务保护、UV、录制和知识库。手头有 Chrome 和 Three.js r129 浏览器构建时，可设置 `YSM_PREVIEW_CHROME`（浏览器执行文件）与 `YSM_PREVIEW_THREE_R129`（Three.js 脚本文件）启用离屏 WebGL 测试。

仓库图标由 [scripts/generate-icon.mjs](scripts/generate-icon.mjs) 程序生成：

```sh
node scripts/generate-icon.mjs
```

## 回放边界

`semantic` 重执行已有完整参数证据的个别建模操作。`native_delta` 回放受支持的原生 Undo 差异。带有位图变化的步骤可能需要用 `snapshot` 查看。大模型在启用教学录制时可能出现明显交互延迟。

## 许可证与来源

沿用 [MIT 许可证](LICENSE)，保留来自 [Lyingice's Blockbench Tools](https://github.com/lyingice/Lyingice-s-Blockbench-Tools) 的版权声明。公开示范模型为合成练习素材，随仓库一同按 MIT 分发。

<div align="center">
  <sub>为方块建模而生 · 本地优先 · 每一步都可检查、可撤销、可回放</sub>
</div>
