# MermaidPreview 多语言字典（`locales.ts`）代码契约

> 文档状态：生效
> 目标代码文件：`packages/client-ui-mermaid-preview/src/client/locales.ts`
> 所属产品能力：Mermaid 文档与对话预览
> 上位依据：《代码契约规则》、[`ITR-20261222-001-Mermaid全屏灯箱`](../../../../../iterations/ITR-20261222-001-Mermaid全屏灯箱.md)
> 适用范围：Mermaid 预览插件的多语言文案键与各语言字典
> 下位产物：对应实现代码、测试及契约一致性检查结果
> 变更依据：[`BIN-20261222-001-Mermaid全屏灯箱`](../../../../../inputs/BIN-20261222-001-Mermaid全屏灯箱.md) · 输入 001–003

## 文件定位

- 文件角色：TypeScript 文案字典模块。
- 所属组件：`@luoanb/dsh-client-ui-mermaid-preview` 的 `mermaidPreview` 语言命名空间。
- 核心对象：各语言的查看器、配置页、图表状态和操作文案。
- 协作对象：各 `MermaidView` 调用方通过翻译函数消费这些键。

## 作用

为 Mermaid 预览的查看器、配置页、状态提示和全屏操作提供共享的多语言文案，并约束所有语言字典使用同一组键。

## 职责边界

负责：

- 导出中文、英文、日文、韩文、德文、法文、西班牙文、葡萄牙文和俄文字典；
- 为全屏按钮与全屏关闭操作提供 `diagram.fullscreen`、`diagram.close` 两个键；
- 通过类型约束保证每种语言包含全部键。

不负责：

- 文案的界面排列和样式；
- 查找或切换页面语言；
- 其他插件或 DSH 核心的语言字典。

## 外部操作

`zh`、`en`、`ja`、`ko`、`de`、`fr`、`es`、`pt`、`ru -> Record<MermaidPreviewKey, string>`

- 输入条件：无。
- 输出语义：各语言字典同时包含既有键和新增键。
- 操作级错误：缺少键时由 TypeScript 类型检查暴露。

## 公共类型

`MermaidPreviewKey`

- 以中文 `zh` 字典的键集合为来源，新增 `'diagram.fullscreen' | 'diagram.close'`。

## 稳定错误

无运行时错误；构建期类型检查保证各语言键集合一致。

## 跨文件依赖

无影响外部行为的跨文件依赖；调用方只通过 `t` 读取键。

## 整体保证

- 九种语言字典的键集合与 `MermaidPreviewKey` 一致。
- 新增全屏文案不改变既有键的名称和含义。
- 字典值保持对应语言的自然表达，中文和英文为新增键的基准。
