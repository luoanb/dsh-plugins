# MermaidView 样式（`MermaidView.module.css`）代码契约

> 文档状态：生效
> 目标代码文件：`packages/client-ui-mermaid-preview/src/client/MermaidView.module.css`
> 所属产品能力：Mermaid 文档与对话预览
> 上位依据：《代码契约规则》、[`ITR-20261222-001-Mermaid全屏灯箱`](../../../../../iterations/ITR-20261222-001-Mermaid全屏灯箱.md)
> 适用范围：Mermaid 内联图、文档图和全屏弹窗的视觉样式
> 下位产物：对应实现代码、测试及契约一致性检查结果
> 变更依据：[`BIN-20261222-001-Mermaid全屏灯箱`](../../../../../inputs/BIN-20261222-001-Mermaid全屏灯箱.md) · 输入 001–003

## 文件定位

- 文件角色：CSS Module 样式表。
- 所属组件：`MermaidView`。
- 核心对象：图表视口、工具栏、全屏遮罩、全屏面板和关闭按钮的样式类名。
- 协作对象：`MermaidView.tsx` 消费本文件导出的类名。

## 作用

让 Mermaid 图在文档流中保持原有尺寸和交互样式，并在全屏弹窗中以覆盖视口的面板呈现，沿用 DSH 主题颜色和层级。

## 职责边界

负责：

- 既有图表视口、画布、工具栏与状态文案样式；
- 全屏遮罩、带顶部窗口避让的全屏面板、全屏视口和关闭按钮样式；
- 使用 DSH 主题变量保持浅色和深色主题一致。

不负责：

- 组件状态、缩放和平移计算；
- 弹窗焦点和无障碍行为；
- 任何页面或宿主全局样式。

## 外部操作

CSS Module 导出类名：

- 既有：`diagram`、`viewport`、`viewportDocument`、`viewportInline`、`canvas`、`toolbar`、`tool`、`scale`、`loading`、`failure`、`failureLine`、`source`。
- 新增：`viewportFullscreen`（全屏视口）、`lightbox`（全屏遮罩与根层）、`lightboxStage`（全屏面板）、`close`（关闭按钮）。

## 公共类型

无。

## 稳定错误

无。

## 跨文件依赖

无对外契约依赖；由 `MermaidView.tsx` 消费样式类名。

## 整体保证

- 全屏根层固定覆盖视口，层级高于页面内容，并为桌面窗口标题栏保留 `--dsh-frame-chrome-top` 避让。
- 全屏面板使用 DSH 主题背景、圆角和阴影，不引入固定浅色或深色。
- 全屏视口填满面板，工具栏仍可在面板内使用；关闭按钮位于面板右上角。
- 既有内联和文档模式的尺寸、定位和工具栏样式不被全屏样式意外改变。
