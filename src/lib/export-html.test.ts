import { describe, expect, it } from "vitest";
import { buildExportHtml, buildPrintHtml } from "./export-html";

describe("buildExportHtml", () => {
  it("wraps body markup in a full html document", () => {
    const html = buildExportHtml({
      title: "Weekly Report",
      bodyHtml: "<h1>Weekly Report</h1><p>Hello</p>"
    });

    expect(html).toContain("<!doctype html>");
    expect(html).toContain("<title>Weekly Report</title>");
    expect(html).toContain("<h1>Weekly Report</h1>");
  });

  it("adds print rules for pdf export", () => {
    const html = buildPrintHtml({
      title: "Weekly Report",
      bodyHtml: "<h1>Weekly Report</h1>"
    });

    expect(html).toContain("@page");
    expect(html).toContain("@media print");
    expect(html).toContain("size: A4");
  });
});
