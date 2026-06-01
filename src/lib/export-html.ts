import type { ExportHtmlOptions } from "../types";

const baseStyles = `
  :root {
    color-scheme: light;
    --bg: #ffffff;
    --surface: #ffffff;
    --border: #e5e6eb;
    --text: #1f2329;
    --muted: #8f959e;
    --accent: #1456f0;
    font-family: "PingFang SC", "Helvetica Neue", "Noto Sans SC", sans-serif;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 42px 18px;
    color: var(--text);
    background: var(--bg);
  }
  main {
    max-width: 860px;
    margin: 0 auto;
    padding: 32px 48px;
    background: var(--surface);
  }
  img, svg, table {
    max-width: 100%;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  th, td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--border);
    text-align: left;
  }
  figure,
  .artifact-widget {
    margin: 24px 0;
  }
  figcaption,
  .artifact-widget__title {
    display: block;
    margin-top: 8px;
    margin-bottom: 10px;
    color: var(--muted);
    font-size: 14px;
    font-weight: 600;
  }
  .artifact-widget {
    padding: 14px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: #fbfcfd;
  }
  .artifact-widget__body {
    overflow: hidden;
  }
`;

export function buildExportHtml(options: ExportHtmlOptions): string {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${options.title}</title>
    <style>${baseStyles}</style>
  </head>
  <body>
    <main>${options.bodyHtml}</main>
  </body>
</html>`;
}

export function buildPrintHtml(options: ExportHtmlOptions): string {
  return buildExportHtml(options).replace(
    "</style>",
    `
  @page {
    size: A4;
    margin: 18mm 16mm;
  }
  @media print {
    body {
      padding: 0;
      background: #ffffff;
    }
    main {
      max-width: none;
      padding: 0;
    }
    .artifact-widget {
      break-inside: avoid;
    }
  }
</style>`
  );
}
