# Mermaid preview demo

Open this file in the workspace file panel: the fence below renders as a
diagram, while every other fence keeps the shared code block.

```mermaid
sequenceDiagram
  participant Panel as File panel
  participant Registry as documentPreviews
  participant Body as sidebar.right.tab.document
  Panel->>Registry: resolve implementation (extension priority)
  Registry-->>Panel: mermaid-preview/markdown
  Panel->>Body: mount registered body
  Body->>Body: render mermaid fences as diagrams
```

An ordinary TypeScript fence must stay a code block:

```ts
const registry = ctx.documentPreviews
registry.register({ id: 'example/diagram', extensions: ['mmd'], loading: 'text-pages', title: () => 'Mermaid' })
```

A broken diagram keeps its source and shows the failure line:

```mermaid
flowchart LR
  A --> 
```
