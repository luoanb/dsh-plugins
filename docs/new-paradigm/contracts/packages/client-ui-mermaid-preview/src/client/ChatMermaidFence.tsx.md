# ChatMermaidFence 对话图表围栏（`ChatMermaidFence.tsx`）代码契约

> 文档状态：生效
> 目标代码文件：`packages/client-ui-mermaid-preview/src/client/ChatMermaidFence.tsx`
> 所属产品能力：Mermaid 文档与对话预览
> 上位依据：《代码契约规则》、[`ITR-20261222-001-Mermaid全屏灯箱`](../../../../../iterations/ITR-20261222-001-Mermaid全屏灯箱.md)
> 适用范围：助手 Markdown 回复中已定稿 Mermaid 围栏的渲染入口
> 下位产物：对应实现代码、测试及契约一致性检查结果
> 变更依据：[`BIN-20261222-001-Mermaid全屏灯箱`](../../../../../inputs/BIN-20261222-001-Mermaid全屏灯箱.md) · 输入 001–003

## 文件定位

- 文件角色：React 围栏图层组件。
- 所属组件：`@luoanb/dsh-client-ui-mermaid-preview` 的 `conversation.chat.markdown.fence` 图层。
- 核心对象：围栏源码、流式标志、回退代码块和本地化标签。
- 协作对象：`MermaidView`、聊天 Markdown 围栏插槽与本地化服务。

## 作用

在助手 Markdown 回复中把已定稿的 `mermaid`/`mmd` 围栏渲染为交互图，同时让流式或空围栏继续显示原始代码块。

## 职责边界

负责：

- 判断流式、空源码并返回原始子内容；
- 为 `MermaidView` 组装加载、失败、缩放、适应窗口、视口、全屏和关闭文案；
- 以 `variant="inline"` 渲染图表。

不负责：

- 围栏插槽注册和语言键分发；
- Mermaid 渲染、缩放、平移和全屏弹窗内部实现。

## 外部操作

`ChatMermaidFence(props) -> ReactNode`

- 输入条件：插槽运行时道具、围栏代码、流式标志、原始子内容和 `mermaidPreview` 翻译函数。
- 输出语义：流式或空代码时返回 `children`；否则返回带全屏入口的 `MermaidView`。
- 操作级错误：未显示图表时保留原始代码块，不抛出异常。

## 公共类型

`ChatMermaidFenceProps`

- `PropsRuntime<'conversation.chat.markdown.fence'> & HocShare<...> & PropsLocale<'mermaidPreview'>`。

## 稳定错误

无。

## 跨文件依赖

`MermaidView` 标签契约扩展后，本文件必须提供新增的 `fullscreen` 和 `close`；缺失由 TypeScript 检查暴露。

## 整体保证

- 所有已定稿的聊天 Mermaid 围栏都获得与其他场景一致的全屏入口。
- 流式回复中的部分围栏从不打开全屏弹窗，也不闪出解析错误。
- 聊天围栏注册键和语言键不由本文件改变。
