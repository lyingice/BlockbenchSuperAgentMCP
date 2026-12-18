# BlockbenchSuperAgentMCP

Blockbench 桌面版的长方体建模助手。通过 Blockbench MCP 提供 46 个结构化工具，也可以在 Blockbench 的「工具」菜单中直接使用。适合 YSM 等以原生 Cube 和 Group 组织的模型。

- **几何与建模** · 查询世界顶点、局部坐标和枢轴，检查接缝、遮挡与穿插，预演并提交镶嵌补块、延展、包边、镜像和 UV 调整。
- **视觉验收** · 生成固定机位的前后图和诊断图，按像素定位方块和面。默认镶嵌外凸上限为 `0.02`，提交前仍需查看实际轮廓。
- **教学与复用** · 本地录制建模操作、截图和标注，按步回放，并预演如何将记录的操作参数适配到另一处结构。

## 安装

1. 在 Blockbench 桌面版安装并启动 [Blockbench MCP Server](https://github.com/jasonjgardner/blockbench-mcp-plugin)。已验证的宿主组合为 Blockbench `5.2.4` 和 MCP Server `1.10.1`。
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

## v0.2.0 的回放边界

`semantic` 重执行已有完整参数证据的个别建模操作。`native_delta` 回放受支持的原生 Undo 差异。带有位图变化的步骤可能需要用 `snapshot` 查看。大模型在启用教学录制时可能出现明显交互延迟。

## 许可证与来源

沿用 [MIT 许可证](LICENSE)，保留来自 [Lyingice's Blockbench Tools](https://github.com/lyingice/Lyingice-s-Blockbench-Tools) 的版权声明。公开示范模型为合成练习素材，随仓库一同按 MIT 分发。
