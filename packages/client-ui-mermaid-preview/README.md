# @luoanb/dsh-client-ui-mermaid-preview

Document previews for the workspace file panel, registered through
`@deepseek-ai/dsh-client-ui-sidebar-documentpreview`'s public seams: the
`documentPreviews` extension registry and the keyed
`sidebar.right.tab.document` seat.

## What it previews

| Input | Behaviour |
|---|---|
| `*.mmd`, `*.mermaid` | Renders the whole file as one Mermaid diagram |
| `*.md`, `*.markdown`, `*.mdown`, `*.mkd`, `*.mkdn` | Renders Markdown and draws every ```mermaid fence as a diagram; all other fences keep the shared code and math blocks |
| Assistant Markdown in the Chat view | Draws each settled ```mermaid / ```mmd fence as a diagram with the same renderer and settings as the document preview; while a message streams the fence stays a code block |

The Markdown implementation registers as an external (`priority: 'extension'`)
implementation, so it outranks the builtin Markdown viewer and is what a
Markdown file opens with. The builtin viewer stays selectable in the file
panel's viewer menu.

## Rendering

Mermaid is bundled into the client artifact and stays behind a dynamic import,
so a page that never opens a diagram does not pay for parsing it. Sources render
with `securityLevel: 'strict'` and `htmlLabels: true`; the diagram theme
follows the computed surface colour behind the preview. A source Mermaid rejects
shows the failure line and its author source instead of an empty frame; Mermaid's own
error diagram is suppressed so it never leaks into the page.

While a Markdown document is still streaming, its ```mermaid fences render as
code blocks; the diagram appears once the fence body is final.

## Configuration

The Host entry exports a schemastery `Config` whose fields are all volatile:
edit them in the plugin's configuration (profile `cordis.patch.yml` or the
plugin configuration editor) and an open page receives the change without a
Host restart.

In the Web UI, open **Plugins** in the sidebar, open the `@luoanb/dsh-bundle`
package, and the `@luoanb/dsh-client-ui-mermaid-preview` row carries a
**Configure** control that opens the settings form below. The form is a
`plugins.row.config` registration keyed by
`@luoanb/dsh-bundle#luoanb-client-ui-mermaid-preview`; a Host `Config` schema
alone does not add a page-manager entry.

| Field | Default | Values |
|---|---|---|
| `theme` | `auto` | `auto` (follows the DSH `--dsw-alias-*` palette through Mermaid's `base` theme), `default`, `neutral`, `dark`, `forest` |
| `layout` | `elk` | `dagre`, `elk`, `elk.stress`, `elk.force`, `elk.mrtree`, `elk.sporeOverlap`, `cose-bilkent`, `swimlane` |
| `look` | `classic` | `classic`, `handDrawn` |
| `fontSize` | `16` | 10–48 px |
| `nodeSpacing` / `rankSpacing` | `50` / `50` | 10–200 |
| `padding` | `15` | 4–80 |
| `curve` | `basis` | `basis`, `linear`, `step`, `stepBefore`, `stepAfter`, `natural`, `cardinal`, `monotoneX`, `monotoneY` |
| `wrappingWidth` | `200` | 60–1000 |

```yaml
- id: luoanb-client-ui-mermaid-preview
  name: "@luoanb/dsh-client-ui-mermaid-preview"
  config:
    layout: elk
    theme: auto
    nodeSpacing: 30
    rankSpacing: 40
    curve: linear
```

Mermaid 12 bundles the ELK layouts itself (`elkjs` is a direct dependency), so
no extra layout package is imported or registered. Per-diagram overrides keep
working through Mermaid's frontmatter, for example:

````markdown
```mermaid
---
config:
  theme: neutral
  flowchart:
    nodeSpacing: 30
    rankSpacing: 40
---
flowchart LR
  A --> B
```
````

## Known differences from the builtin Markdown viewer

- A leading YAML frontmatter block renders verbatim instead of as a field list.
- Local images resolve through the authenticated `api/file` route, as the
  builtin viewer does; unsupported schemes fall back to the authored URL.
