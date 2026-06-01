import DOMPurify from "dompurify";
import { encodeArtifactContent } from "../editor/artifact-widget-utils";
import { normalizeEditorHtml } from "./html-normalize";

const BODY_ALLOWED_TAGS = [
  "a",
  "blockquote",
  "br",
  "circle",
  "code",
  "defs",
  "div",
  "ellipse",
  "em",
  "figcaption",
  "figure",
  "g",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "li",
  "line",
  "linearGradient",
  "marker",
  "ol",
  "p",
  "path",
  "polygon",
  "polyline",
  "pre",
  "radialGradient",
  "rect",
  "span",
  "stop",
  "strong",
  "svg",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "text",
  "tspan",
  "ul"
];

const BODY_ALLOWED_ATTR = [
  "alt",
  "class",
  "colspan",
  "d",
  "fill",
  "font-size",
  "height",
  "href",
  "offset",
  "opacity",
  "points",
  "r",
  "rowspan",
  "src",
  "stroke",
  "stroke-width",
  "style",
  "title",
  "transform",
  "viewBox",
  "width",
  "x",
  "x1",
  "x2",
  "y",
  "y1",
  "y2"
];

function buildImportedArtifactMarker(kind: "svg" | "mermaid" | "html", content: string, title: string) {
  const marker = document.createElement("div");
  marker.dataset.artifactWidget = "true";
  marker.dataset.artifactKind = kind;
  marker.dataset.artifactTitle = title;
  marker.dataset.artifactContent = encodeArtifactContent(content);
  marker.innerHTML = '<span class="artifact-widget-placeholder">AI artifact</span>';
  return marker;
}

function isMermaidCodeBlock(element: Element) {
  const code = element.matches("code") ? element : element.querySelector("code");
  const className = code?.getAttribute("class") ?? "";
  const text = code?.textContent?.trim().toLowerCase() ?? element.textContent?.trim().toLowerCase() ?? "";

  return (
    className.includes("language-mermaid") ||
    text.startsWith("graph ") ||
    text.startsWith("flowchart ") ||
    text.startsWith("sequencediagram")
  );
}

function convertImportArtifacts(container: DocumentFragment) {
  container.querySelectorAll<HTMLElement>("figure.artifact-frame").forEach((figure) => {
    const title = figure.querySelector(".artifact-title")?.textContent?.trim() || "导入图块";
    figure.querySelector(".artifact-title")?.remove();
    figure.querySelector("figcaption")?.remove();
    const kind = figure.querySelector("svg") ? "svg" : figure.querySelector("table") ? "html" : "html";
    figure.replaceWith(buildImportedArtifactMarker(kind, figure.innerHTML, title));
  });

  container.querySelectorAll<SVGElement>("svg").forEach((svg) => {
    svg.replaceWith(buildImportedArtifactMarker("svg", svg.outerHTML, "导入 SVG"));
  });

  container.querySelectorAll<HTMLElement>("pre, code").forEach((element) => {
    if (!container.contains(element) || !isMermaidCodeBlock(element)) {
      return;
    }

    const code = element.matches("code") ? element : element.querySelector("code");
    const content = code?.textContent?.trim() ?? element.textContent?.trim() ?? "";
    element.replaceWith(buildImportedArtifactMarker("mermaid", content, "导入 Mermaid"));
  });
}

export function htmlToDocumentHtml(rawHtml: string): string {
  if (typeof document === "undefined") {
    return normalizeEditorHtml(rawHtml);
  }

  const parsed = new DOMParser().parseFromString(rawHtml, "text/html");
  const bodyHtml = parsed.body.innerHTML.trim() || rawHtml;
  const sanitized = DOMPurify.sanitize(bodyHtml, {
    ALLOWED_TAGS: BODY_ALLOWED_TAGS,
    ALLOWED_ATTR: BODY_ALLOWED_ATTR
  });
  const template = document.createElement("template");
  template.innerHTML = sanitized;
  convertImportArtifacts(template.content);

  return normalizeEditorHtml(template.innerHTML);
}
