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
});
