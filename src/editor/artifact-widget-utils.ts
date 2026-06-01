import DOMPurify from "dompurify";
import type { ArtifactKind } from "../types";

export type ArtifactWidgetAttrs = {
  kind: ArtifactKind;
  content: string;
  title?: string;
};

export type ArtifactWidgetNode = {
  type: "artifactWidget";
  attrs: ArtifactWidgetAttrs;
};

export function encodeArtifactContent(content: string): string {
  return encodeURIComponent(content);
}

export function decodeArtifactContent(content: string | null | undefined): string {
  if (!content) {
    return "";
  }

  try {
    return decodeURIComponent(content);
  } catch {
    return content;
  }
}

export function buildArtifactWidgetNode(attrs: ArtifactWidgetAttrs): ArtifactWidgetNode {
  return {
    type: "artifactWidget",
    attrs
  };
}

function sanitizeArtifactContent(kind: ArtifactKind, content: string): string {
  if (kind === "image") {
    return DOMPurify.sanitize(content, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  }

  return DOMPurify.sanitize(content, {
    USE_PROFILES: { html: true, svg: true, svgFilters: true }
  });
}

export function renderArtifactWidgetHtml(attrs: ArtifactWidgetAttrs): string {
  const safeKind = attrs.kind;
  const title = DOMPurify.sanitize(attrs.title ?? "", { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  const content = sanitizeArtifactContent(safeKind, attrs.content);
  const body =
    safeKind === "image"
      ? `<img src="${content}" alt="${title}" />`
      : safeKind === "mermaid"
        ? `<pre class="artifact-widget__mermaid">${content}</pre>`
        : content;

  const titleHtml = title ? `<figcaption class="artifact-widget__title">${title}</figcaption>` : "";

  return `<figure class="artifact-widget artifact-widget--${safeKind}">${titleHtml}<div class="artifact-widget__body">${body}</div></figure>`;
}

export function renderArtifactWidgetsForExport(html: string): string {
  if (typeof document === "undefined") {
    return html;
  }

  const template = document.createElement("template");
  template.innerHTML = html;

  template.content.querySelectorAll<HTMLElement>("[data-artifact-widget='true']").forEach((node) => {
    const kind = (node.dataset.artifactKind || "html") as ArtifactKind;
    const content = decodeArtifactContent(node.dataset.artifactContent);
    const title = node.dataset.artifactTitle;
    const wrapper = document.createElement("template");
    wrapper.innerHTML = renderArtifactWidgetHtml({ kind, content, title });
    const rendered = wrapper.content.firstElementChild;
    if (rendered) {
      node.replaceWith(rendered);
    }
  });

  return template.innerHTML;
}
