import DOMPurify from "dompurify";
import type { ArtifactKind } from "../types";

const wrapFigure = (content: string, title?: string, caption?: string) => {
  const titleHtml = title ? `<strong class="artifact-title">${title}</strong>` : "";
  const captionHtml = caption ? `<figcaption>${caption}</figcaption>` : "";

  return `<figure class="artifact-frame">${titleHtml}${content}${captionHtml}</figure>`;
};

export function buildArtifactHtml(
  kind: ArtifactKind | "html",
  rawContent: string,
  title?: string,
  caption?: string
): string {
  const sanitized = DOMPurify.sanitize(rawContent, {
    USE_PROFILES: { html: true, svg: true, svgFilters: true }
  });

  if (kind === "image") {
    return wrapFigure(`<img src="${sanitized}" alt="${title ?? "AI image"}" />`, title, caption);
  }

  return wrapFigure(sanitized, title, caption);
}
