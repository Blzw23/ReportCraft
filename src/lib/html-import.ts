import DOMPurify from "dompurify";
import { normalizeEditorHtml } from "./html-normalize";

const BODY_ALLOWED_TAGS = [
  "a",
  "blockquote",
  "br",
  "code",
  "div",
  "em",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "li",
  "ol",
  "p",
  "pre",
  "span",
  "strong",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul"
];

const BODY_ALLOWED_ATTR = ["alt", "class", "colspan", "href", "rowspan", "src", "title"];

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

  return normalizeEditorHtml(sanitized);
}
