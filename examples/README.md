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

## 0.3：比较同一条缝的亮褶与收口

在原样件副本尚未补缝时，关闭滑块覆盖，将下面的参数交给 `fit_gap_cube`。本例有意将外凸上限明确设为 `0.11`，只用于这件样件。

```json
{
  "sources": ["FrontPleat", "CornerPleat"],
  "intent": "raised_pleat", "offsetRange": [0.02, 0.10],
  "maxExternalProtrusion": 0.11, "candidateCount": 3,
  "mode": "single", "uvMode": "share", "previewOnly": true
}
```

换成 `inset_join` 再预览，不要先提交。两次分别比较 `actualOffset` 的正负及绝对值 0.02、0.06、0.10，顺序按评分而非幅度。外提 0.10 档在此样件的覆盖率仅约 84.6%，仍可能通过默认硬约束；要完整遮缝可以提高 `minGapCoverage`，而不是只看外提效果。
