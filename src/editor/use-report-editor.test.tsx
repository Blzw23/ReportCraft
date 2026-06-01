import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildArtifactWidgetNode } from "./artifact-widget-utils";
import { useReportEditor } from "./use-report-editor";

describe("useReportEditor", () => {
  it("serializes inserted artifacts as draggable widget markers", async () => {
    const { result } = renderHook(() =>
      useReportEditor({
        initialContent: "<p>Hello</p>",
        onUpdate: () => undefined
      })
    );

    await waitFor(() => {
      expect(result.current).not.toBeNull();
    });

    result.current
      ?.chain()
      .focus()
      .insertContent(
        buildArtifactWidgetNode({
          kind: "svg",
          content: "<svg viewBox=\"0 0 10 10\"><rect width=\"10\" height=\"10\" /></svg>"
        })
      )
      .run();

    const html = result.current?.getHTML() ?? "";
    expect(html).toContain("data-artifact-widget=\"true\"");
    expect(html).toContain("data-artifact-kind=\"svg\"");
    expect(html).toContain("AI artifact");
  });
});
