import { describe, expect, it } from "vitest";
import { buildArtifactWidgetNode, renderArtifactWidgetsForExport } from "./artifact-widget-utils";

describe("artifact widgets", () => {
  it("builds an atomic Tiptap node for generated artifacts", () => {
    const node = buildArtifactWidgetNode({
      kind: "svg",
      content: "<svg viewBox=\"0 0 10 10\"><rect width=\"10\" height=\"10\" /></svg>"
    });

    expect(node).toEqual({
      type: "artifactWidget",
      attrs: {
        kind: "svg",
        content: "<svg viewBox=\"0 0 10 10\"><rect width=\"10\" height=\"10\" /></svg>"
      }
    });
  });

  it("does not render a default title when none is provided", () => {
    const html = renderArtifactWidgetsForExport(
      `<div data-artifact-widget="true" data-artifact-kind="svg" data-artifact-content="${encodeURIComponent("<svg />")}"><span>SVG</span></div>`
    );

    expect(html).not.toContain("AI 生成内容");
    expect(html).not.toContain("artifact-widget__title");
  });

  it("renders serialized widget markers as real artifact html for export", () => {
    const source = encodeURIComponent("<svg viewBox=\"0 0 10 10\"><rect width=\"10\" height=\"10\" /></svg>");
    const html = `<p>Before</p><div data-artifact-widget="true" data-artifact-kind="svg" data-artifact-title="流程图" data-artifact-content="${source}"><span>SVG</span></div><p>After</p>`;

    const rendered = renderArtifactWidgetsForExport(html);

    expect(rendered).toContain("<p>Before</p>");
    expect(rendered).toContain("artifact-widget");
    expect(rendered).toContain("流程图");
    expect(rendered).toContain("<svg");
    expect(rendered).toContain("<p>After</p>");
  });
});
