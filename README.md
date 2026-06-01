# ReportCraft

ReportCraft is a local-first HTML document editor for weekly reports, plans, and technical notes. It keeps the writing experience close to Markdown and Feishu Docs, while making it easy to insert AI-generated SVG diagrams, tables, Mermaid snippets, images, and self-contained HTML widgets.

The project is currently designed for single-user local use.

## Features

- Clean document editor built with React, Vite, and Tiptap.
- Markdown import, HTML import, and static HTML export.
- PDF export through the browser print flow.
- Local workspace directory support for `.report.json` documents.
- Draggable artifact widgets for generated SVG, HTML, Mermaid, table, and image content.
- Image inpainting dialog for generated image widgets.
- AI provider configuration through `.env`.
- Widget prompt library under `.reportcraft/widgets/templates`.
- GitHub Pages build workflow.

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open:

```txt
http://127.0.0.1:5173
```

The dev server can use any free Vite port. In local development I often run:

```bash
npm run dev -- --host 127.0.0.1 --port 4173
```

## Scripts

```bash
npm run dev      # start local dev server
npm run build    # type-check and build production assets
npm test         # run Vitest test suite
npm run preview  # preview production build
```

## AI Provider Configuration

Copy `.env.example` to `.env`, then fill in your local gateway or model provider values.

Each provider uses the same numbered fields:

```bash
VITE_PROVIDER_1_ID=qwen-gateway
VITE_PROVIDER_1_NAME=Qwen Gateway
VITE_PROVIDER_1_MODELS=qwen3.6-plus,kimi-k2.6-ali,claude-opus-4-6-v1,gpt-image-2,doubao-seedream-5-0-lite
PROVIDER_1_BASE_URL=https://example.com/llm/your-consumer-id
PROVIDER_1_API_KEY=replace-me
```

For DeepSeek-style OpenAI-compatible providers, URL + API key + provider id/name + model list is enough:

```bash
VITE_PROVIDER_2_ID=deepseek
VITE_PROVIDER_2_NAME=DeepSeek
VITE_PROVIDER_2_MODELS=deepseek-chat,deepseek-reasoner
PROVIDER_2_BASE_URL=https://api.deepseek.com
PROVIDER_2_API_KEY=replace-me
```

Keep URL and key fields without the `VITE_` prefix. Vite exposes `VITE_` variables to the browser, while `PROVIDER_N_BASE_URL` and `PROVIDER_N_API_KEY` stay in the local dev-server proxy.

## Widget Templates

Widget prompt templates live in:

```txt
.reportcraft/widgets/templates
```

Each template contains:

```txt
widget.json
source-prompt.md
```

The app keeps a lightweight template index in [src/lib/widget-templates.ts](src/lib/widget-templates.ts). Templates are intended to guide AI generation into self-contained HTML/CSS/SVG that can be inserted into the document and exported cleanly.

Current templates include:

- `bar-chart`
- `bento-card`
- `dynamic-island-toc`
- `moving-border`
- `project-showcase`
- `team-section-block`
- `testimonial-v2`

## Workspace Documents

ReportCraft can open a local workspace directory and scan `.report.json` files recursively. This uses the browser File System Access API, so Chrome or Edge is recommended for workspace features.

Documents are saved as JSON with HTML content inside. Generated visual assets are stored as artifact widgets in the document so the file can be reopened later without rerunning AI generation.

Use `导入 HTML` to parse a local `.html` or `.htm` file into the document editor. The importer extracts the page body, removes unsafe tags and attributes, then normalizes headings, paragraphs, lists, tables, images, and code blocks into the editor's HTML document format.

## Security Notes

- `.env` is ignored by Git and should not be committed.
- API requests are proxied through the local Vite dev server so provider keys do not need to be placed in browser-visible `VITE_` variables.
- The current app is intended for local single-user workflows, not hosted multi-user collaboration.

## Development Checks

Before publishing changes:

```bash
npm test
npm run build
```

## Deployment

The repository includes a GitHub Pages workflow in [.github/workflows/deploy.yml](.github/workflows/deploy.yml). Configure GitHub Pages to use GitHub Actions, then push to `main`.

## Example

An example document lives at [examples/weekly-report.report.json](examples/weekly-report.report.json).
