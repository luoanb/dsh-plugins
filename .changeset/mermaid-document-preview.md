---
"@luoanb/dsh-client-ui-mermaid-preview": minor
"@luoanb/dsh-bundle": minor
---

Add Mermaid document previews to the workspace file panel: standalone
`.mmd`/`.mermaid` sources render as diagrams, and Markdown documents render
their ```mermaid fences as diagrams while every other fence keeps the shared
code and math blocks.

Assistant Markdown in the Chat view also draws settled ```mermaid and ```mmd
fences as diagrams with the same viewer and live settings; a fence still
streaming keeps its code block.

The viewer supports wheel/pinch zoom and drag panning (same interaction as the
image lightbox), follows the DSH theme palette, exposes a configurable layout
engine (including Mermaid 12's built-in ELK layouts), spacing, curve, font size
and style settings, and registers a Plugins-page configuration form for the
`luoanb-client-ui-mermaid-preview` row.
