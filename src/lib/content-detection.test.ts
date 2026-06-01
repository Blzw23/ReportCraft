import { describe, expect, it } from "vitest";
import { detectArtifactKind } from "./content-detection";

describe("detectArtifactKind", () => {
  it("detects raw svg payloads", () => {
    expect(detectArtifactKind("<svg><rect /></svg>")).toBe("svg");
  });

  it("detects html tables", () => {
    expect(detectArtifactKind("<table><tr><td>A</td></tr></table>")).toBe("table");
  });

  it("detects mermaid syntax", () => {
    expect(detectArtifactKind("graph TD\nA-->B")).toBe("mermaid");
  });

  it("falls back to html for generic snippets", () => {
    expect(detectArtifactKind("<div>Hello</div>")).toBe("html");
  });
});
