# MermaidDocumentBody 独立图表预览体（`MermaidDocumentBody.tsx`）代码契约

> 文档状态：生效
> 目标代码文件：`packages/client-ui-mermaid-preview/src/client/MermaidDocumentBody.tsx`
> 所属产品能力：Mermaid 文档与对话预览
> 上位依据：《代码契约规则》、[`ITR-20261222-001-Mermaid全屏灯箱`](../../../../../iterations/ITR-20261222-001-Mermaid全屏灯箱.md)
> 适用范围：独立 `.mmd`/`.mermaid` 文件预览的查看器入口与标签传递
> 下位产物：对应实现代码、测试及契约一致性检查结果
> 变更依据：[`BIN-20261222-001-Mermaid全屏灯箱`](../../../../../inputs/BIN-20261222-001-Mermaid全屏灯箱.md) · 输入 001–003

## 文件定位

- 文件角色：React 文档预览组件。
- 所属组件：`@luoanb/dsh-client-ui-mermaid-preview`。
- 核心对象：独立 Mermaid 源码文本和文档预览尺寸的 `MermaidView`。
- 协作对象：`MermaidView`、文档预览道具和本地化服务。

## 作用

把独立 Mermaid 源文件渲染为占满文档面板的交互图，并为查看器提供本地化标签。

## 职责边界

负责：

- 仅在内容为文本时渲染图表；
- 以 `variant="document"` 渲染 `MermaidView`；
- 传入加载、失败、缩放、适应窗口、视口、全屏和关闭文案。

不负责：

- Mermaid 渲染、缩放、平移和全屏弹窗实现；
- 文件类型识别和预览实现注册。

## 外部操作

`MermaidDocumentBody(props) -> ReactNode`

- 输入条件：文档预览标准道具与 `mermaidPreview` 翻译函数。
- 输出语义：文档标记容器内的 `MermaidView`；文本到达后按累计内容渲染。
- 操作级错误：非文本内容返回 `null`。

## 公共类型

`MermaidDocumentBodyProps`

- `DocumentPreviewProps & PropsLocale<'mermaidPreview'>`。

## 稳定错误

无。

## 跨文件依赖

`MermaidView` 标签契约扩展后，本文件必须提供新增的 `fullscreen` 和 `close`；缺失由 TypeScript 检查暴露。

## 整体保证

- 独立 Mermaid 文件与文档中的 Mermaid 围栏通过同一查看器提供全屏入口。
- 组件对非文本内容保持静默返回，不改变文档预览的空状态处理。
