import { describe, expect, it } from "vitest";
import { htmlToDocumentHtml } from "./html-import";

describe("htmlToDocumentHtml", () => {
  it("extracts safe body html for the editor", () => {
    const html = htmlToDocumentHtml(`
      <html>
        <head><title>Ignored</title><script>alert("x")</script></head>
        <body><h1>HTML 标题</h1><p onclick="bad()">正文</p></body>
      </html>
    `);

    expect(html).toContain("<h1>HTML 标题</h1>");
    expect(html).toContain("<p>正文</p>");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onclick");
  });

  it("turns imported inline svg into an artifact widget and keeps normal images inline", () => {
    const html = htmlToDocumentHtml(`
      <body>
        <p>正文图片继续作为正文内容。</p>
        <svg viewBox="0 0 10 10"><rect width="10" height="10" /></svg>
        <img src="https://example.com/chart.png" alt="chart" />
      </body>
    `);
    const template = document.createElement("template");
    template.innerHTML = html;
    const widget = template.content.querySelector<HTMLElement>("[data-artifact-widget='true']");
    const image = template.content.querySelector("img");

    expect(widget?.dataset.artifactKind).toBe("svg");
    expect(decodeURIComponent(widget?.dataset.artifactContent ?? "")).toContain("<svg");
    expect(image?.getAttribute("src")).toBe("https://example.com/chart.png");
    expect(image?.getAttribute("alt")).toBe("chart");
  });

  it("turns imported mermaid blocks into artifact widgets", () => {
    const html = htmlToDocumentHtml(`
      <body>
        <pre><code class="language-mermaid">graph TD
          A-->B
        </code></pre>
      </body>
    `);
    const template = document.createElement("template");
    template.innerHTML = html;
    const widget = template.content.querySelector<HTMLElement>("[data-artifact-widget='true']");

    expect(widget?.dataset.artifactKind).toBe("mermaid");
    expect(decodeURIComponent(widget?.dataset.artifactContent ?? "")).toContain("graph TD");
  });
});
