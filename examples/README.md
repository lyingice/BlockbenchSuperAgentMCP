# 公开样件

插件安装和 MCP 连接见[项目 README](../README.md)。

## Tideglass Skirt 裙摆缝隙

下载 [tideglass-skirt.bbmodel](./tideglass-skirt.bbmodel)，在 Blockbench 中打开。样件由 12 个程序生成的立方体、5 个可编辑分组和一张内嵌的 32 × 16 原创色板组成。

1. 切到编辑模式，在大纲中展开 `Tideglass Skirt → Front Pleats`。从正面看，腰扣右下方的竖缝位于 `FrontPleat` 和 `CornerPleat` 之间。
2. 打开「工具 → YSM 镶嵌补块」，粘贴下方 JSON 并点击「执行」。从 MCP 调用时，将同一参数传给 `fit_gap_cube`。
3. 确认状态为 `candidates_ready`，检查候选的 `hardConstraintsSatisfied`，并在正面、斜上和斜下的同机位对照中观察下摆色带与缝隙。省略外凸参数会使用默认上限 `0.02`。
4. 在面板中点击「应用…候选」。从 MCP 提交时，调用 `apply_gap_candidate`，传入 `candidates[0].candidateId`、预览返回的 `projectId` 和以 `expectedRevision` 传入的 `revision`。应用会在 `Front Pleats` 下添加 `Seam Inlay`，沿用来源贴图的 UV。可用撤销回到开缝状态。

```json
{
  "sources": ["FrontPleat", "CornerPleat"],
  "mode": "single",
  "uvMode": "share",
  "candidateCount": 1,
  "previewOnly": true,
  "views": ["front", "iso_front_right", "custom"],
  "name": "Seam Inlay"
}
```

依赖已就绪时，在仓库根目录运行 Node 回归。测试用内存场景执行拟合和应用，并核对源块与样件文件保持原状。

```sh
node --test test/public-examples.test.js
```

实测检查 36 个方案，首选 `inset` 创建 1 个补块。`maxExternalProtrusion` 为 `0`，`gapCoverage` 为 `1`，`visibleGapArea` 和 `visibleOverlapArea` 均为 `0`。求解器报告的体积采样覆盖率为 `0.4375`。
