# MCP and AI tools

Status: **not built.** There is no Bloodcell MCP server.

## What exists

- **Bloodwork's Agent pane** runs a coding agent beside a project ([Bloodwork › AI assistant](../bloodwork/ai.html)).
- These docs are plain pages, one topic each, with code that is compiled (`examples/docsnippets`), so a model can
  read them as reference.
- The [coding guides](coding-guides.html) end with rules for coding agents.

## The plan

An MCP server with two tools: `docs` (search and read these pages) and `preview` (build a small Bloodcell app for the
web and show it live in the chat, with errors sent back to the model). The web build already makes such a preview
possible ([Web](web.html)).
