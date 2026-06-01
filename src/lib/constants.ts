import type { ReportDocument, ReportTheme } from "../types";
import { normalizeEditorHtml } from "./html-normalize";

export const DEFAULT_THEME: ReportTheme = {
  fontFamily: '"Iowan Old Style", "Palatino Linotype", "Noto Serif SC", serif',
  accentColor: "#0f766e"
};

export const DEFAULT_EDITOR_HTML = normalizeEditorHtml(`
  <h1>本周项目进展</h1>
  <p>这里像 Markdown 和飞书文档一样写正文。需要图、表格、流程图时，在右侧 AI 面板生成，再插入到当前文档。</p>
  <blockquote>重点是文档体验，AI 结果只是优雅地进入文档，而不是把你拖进一个复杂的模板系统。</blockquote>
`);

export function createEmptyDocument(): ReportDocument {
  return {
    version: 1,
    title: "未命名文档",
    theme: DEFAULT_THEME,
    contentHtml: DEFAULT_EDITOR_HTML,
    savedAt: new Date().toISOString(),
    blocks: []
  };
}
