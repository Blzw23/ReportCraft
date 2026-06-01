import type { ArtifactKind } from "../types";

export function detectArtifactKind(content: string): ArtifactKind | "html" {
  const normalized = content.trim().toLowerCase();

  if (normalized.startsWith("<svg")) {
    return "svg";
  }

  if (normalized.startsWith("<table")) {
    return "table";
  }

  if (
    normalized.startsWith("graph ") ||
    normalized.startsWith("flowchart ") ||
    normalized.startsWith("sequenceDiagram".toLowerCase())
  ) {
    return "mermaid";
  }

  if (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("data:image/")
  ) {
    return "image";
  }

  return "html";
}
