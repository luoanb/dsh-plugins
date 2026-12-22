# MermaidView 交互式 Mermaid 查看器（`MermaidView.tsx`）代码契约

> 文档状态：生效
> 目标代码文件：`packages/client-ui-mermaid-preview/src/client/MermaidView.tsx`
> 所属产品能力：Mermaid 文档与对话预览
> 上位依据：《代码契约规则》、[`ITR-20261222-001-Mermaid全屏灯箱`](../../../../../iterations/ITR-20261222-001-Mermaid全屏灯箱.md)
> 适用范围：Mermaid 图的渲染、内联查看、全屏弹窗与交互控制
> 下位产物：对应实现代码、测试及契约一致性检查结果
> 变更依据：[`BIN-20261222-001-Mermaid全屏灯箱`](../../../../../inputs/BIN-20261222-001-Mermaid全屏灯箱.md) · 输入 001–003

## 文件定位

- 文件角色：React 客户端组件与交互逻辑。
- 所属组件：`@luoanb/dsh-client-ui-mermaid-preview`。
- 核心对象：Mermaid 源码、渲染后的 SVG、视口缩放/平移状态和全屏弹窗状态。
- 协作对象：Mermaid 渲染、设置订阅、缩放几何计算和本文件样式模块。

## 作用

把一段 Mermaid 源码渲染成可交互图表；在文档预览和聊天回复中以文档尺寸或内联尺寸展示，并允许用户打开覆盖视口的全屏弹窗，在弹窗中继续缩放、平移和适应窗口。

## 职责边界

负责：

- Mermaid 源码的加载、失败和静态降级展示；
- 内联、文档和全屏三种展示模式的视口拟合、缩放、平移、双击和键盘控制；
- 全屏按钮、全屏弹窗的打开与关闭、关闭时焦点恢复、`Esc` 与遮罩关闭；
- 向调用方暴露可本地化的查看器标签类型。

不负责：

- 是否在聊天或文档中显示查看器；由调用方决定；
- Mermaid 解析、布局和主题算法；
- DSH 核心图片灯箱或其他图片预览；
- 浏览器原生 Fullscreen API。

## 外部操作

`MermaidView({ source, labels, variant? }) -> ReactNode`

- 输入条件：`source` 为 Mermaid 源码；`labels` 包含既有查看器文案以及 `fullscreen`、`close`；`variant` 默认为 `inline`。
- 输出语义：加载中或失败状态；无可定位尺寸时的静态降级图；或带工具栏的交互查看器。点击全屏按钮后在 `document.body` 中渲染 `role="dialog"`、`aria-modal="true"` 的弹窗。
- 操作级错误：Mermaid 渲染异常显示失败信息和源码，不向组件树抛出错误。

## 公共类型

`MermaidViewLabels`

- `loading`、`failed`：加载与失败文案。
- `zoomIn`、`zoomOut`、`fit`：缩放控制文案。
- `viewport`：图表视口的无障碍名称。
- `fullscreen`：新增，全屏按钮和全屏弹窗的无障碍名称。
- `close`：新增，全屏关闭按钮的无障碍名称。

`MermaidViewVariant`

- 维持 `'document' | 'inline'` 公共取值；全屏弹窗使用内部展示模式，不改变调用方契约。

## 稳定错误

无对外错误码。Mermaid 渲染失败通过界面失败信息和源码展示，不产生稳定异常类型。

## 跨文件依赖

无新增外部契约依赖；沿用既有 Mermaid 渲染、设置、缩放几何和样式模块。

## 整体保证

- 独立 Mermaid 文件、Markdown 文档和聊天回复中的 Mermaid 图，只要渲染出带可定位尺寸的 SVG，都显示全屏按钮。
- 流式未定稿、空源码和渲染失败状态不显示可用的全屏入口，并保持原有降级行为。
- 全屏弹窗覆盖整个应用视口并阻止背景交互；关闭后焦点返回打开它的全屏按钮。
- 内联查看的缩放、平移、双击和键盘行为保持原语义；全屏弹窗复用同一份已渲染 SVG 和同一套交互模型。
- 同一页面中的多个查看器各自维护独立状态；同一图的内联和全屏状态互不污染。
- 不修改 DSH 核心。

## 按需扩展

文件内关系：

- 一个 `MermaidView` 至多对应一个全屏弹窗；弹窗随查看器关闭或卸载而移除。

状态：

- 全屏状态：`closed -> open`（点击全屏按钮）；`open -> closed`（关闭按钮、`Esc`、点击弹窗外遮罩、源码或设置刷新）。

兼容性：

- 调用方只需为 `MermaidViewLabels` 补充 `fullscreen` 和 `close`；既有 `document`/`inline` 行为不改变。
