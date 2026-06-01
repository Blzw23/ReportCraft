import { describe, expect, it } from "vitest";
import { normalizeEditorHtml } from "./html-normalize";

describe("normalizeEditorHtml", () => {
  it("migrates legacy artifact figures into widget markers", () => {
    const html = normalizeEditorHtml(
      "<p>Before</p><figure class=\"artifact-frame\"><strong class=\"artifact-title\">AI 生成内容</strong><svg viewBox=\"0 0 10 10\"><rect width=\"10\" height=\"10\" /></svg></figure>"
    );

    expect(html).toContain("data-artifact-widget=\"true\"");
    expect(html).toContain("data-artifact-kind=\"svg\"");
    expect(html).toContain("data-artifact-title=\"AI 生成内容\"");
    expect(decodeURIComponent(html)).toContain("<svg");
  });
});
