import { marked } from "marked";
import { normalizeEditorHtml } from "./html-normalize";

export function markdownToHtml(markdown: string): string {
  return normalizeEditorHtml(marked.parse(markdown) as string);
}
