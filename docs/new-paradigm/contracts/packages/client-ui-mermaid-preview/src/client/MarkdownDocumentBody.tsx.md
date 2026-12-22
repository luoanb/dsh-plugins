# MarkdownDocumentBody 文档预览体（`MarkdownDocumentBody.tsx`）代码契约

> 文档状态：生效
> 目标代码文件：`packages/client-ui-mermaid-preview/src/client/MarkdownDocumentBody.tsx`
> 所属产品能力：Mermaid 文档与对话预览
> 上位依据：《代码契约规则》、[`ITR-20261222-001-Mermaid全屏灯箱`](../../../../../iterations/ITR-20261222-001-Mermaid全屏灯箱.md)
> 适用范围：Markdown 文档预览中 Mermaid 围栏的渲染入口与标签传递
> 下位产物：对应实现代码、测试及契约一致性检查结果
> 变更依据：[`BIN-20261222-001-Mermaid全屏灯箱`](../../../../../inputs/BIN-20261222-001-Mermaid全屏灯箱.md) · 输入 001–003

## 文件定位

- 文件角色：React 文档预览组件。
- 所属组件：`@luoanb/dsh-client-ui-mermaid-preview`。
- 核心对象：Markdown 文本、Mermaid 围栏和文档图片路径解析。
- 协作对象：`MermaidView`、`fence` 分类、`frontmatter` 拆分、文档预览道具与本地化服务。

## 作用

以插件自定义的 Markdown 预览替代内置预览，把文档中的 Mermaid 围栏渲染成可交互图，同时保留其他代码块、数学块和图片路径解析行为。

## 职责边界

负责：

- 向 `MarkdownText` 提供代码与文档标签；
- 把非流式 Mermaid 围栏交给 `MermaidView` 渲染；
- 为 `MermaidView` 提供全屏和关闭文案；
- 保留流式围栏使用代码块的行为。

不负责：

- Mermaid 渲染和全屏弹窗内部交互；
- 文档预览实现注册；
- Markdown 解析本身。

## 外部操作

`MarkdownDocumentBody(props) -> ReactNode`

- 输入条件：文档预览标准道具与非文本内容；`t` 为 `mermaidPreview` 命名空间翻译函数。
- 输出语义：带 data 标记的 Markdown 文档视图；其中完成的 Mermaid 围栏渲染为带全屏入口的 `MermaidView`。
- 操作级错误：非文本内容返回 `null`，不抛出异常。

## 公共类型

`MarkdownDocumentBodyProps`

- `DocumentPreviewProps & PropsLocale<'mermaidPreview'>`。

## 稳定错误

无。

## 跨文件依赖

`MermaidView` 的标签契约扩展 `fullscreen` 和 `close` 后，本文件必须从同一翻译命名空间提供这两个值；失败时由 TypeScript 检查暴露缺失。

## 整体保证

- 所有完成的 Mermaid 围栏都获得相同的全屏入口和交互能力。
- 流式 Mermaid 围栏继续显示代码块，不提前显示全屏入口。
- 非 Mermaid 围栏、数学块、frontmatter 和文档图片路径的既有行为不改变。
