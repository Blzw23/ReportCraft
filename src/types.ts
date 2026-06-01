export type AiCapability =
  | "text"
  | "image"
  | "svg"
  | "html"
  | "table"
  | "mermaid";

export type AiModel = {
  id: string;
  label: string;
  capabilities: AiCapability[];
};

export type AiProvider = {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  transport: "openai" | "anthropic";
  proxyPath?: string;
  models: AiModel[];
};

export type ArtifactKind = "svg" | "table" | "mermaid" | "html" | "image";

export type ReportTheme = {
  fontFamily: string;
  accentColor: string;
};

export type TextBlock = {
  id: string;
  type: "text";
  html: string;
};

export type CodeBlock = {
  id: string;
  type: "code";
  code: string;
  language?: string;
};

export type TableBlock = {
  id: string;
  type: "table";
  html: string;
  title?: string;
};

export type ImageBlock = {
  id: string;
  type: "image";
  src: string;
  alt?: string;
  title?: string;
  caption?: string;
};

export type EmbedBlock = {
  id: string;
  type: "embed";
  embedType: "svg" | "html" | "mermaid";
  source: string;
  title?: string;
  caption?: string;
};

export type ReportBlock =
  | TextBlock
  | CodeBlock
  | TableBlock
  | ImageBlock
  | EmbedBlock;

export type ReportDocument = {
  version: 1;
  title: string;
  theme: ReportTheme;
  contentHtml: string;
  savedAt: string;
  blocks: ReportBlock[];
};

export type ExportHtmlOptions = {
  title: string;
  bodyHtml: string;
};

export type WorkspaceDocumentEntry = {
  name: string;
  path: string;
  title: string;
  savedAt?: string;
  handle: FileSystemFileHandle;
};

export type WidgetTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  sourcePromptPath: string;
  outputKind: "html" | "svg" | "image" | "table" | "mermaid";
  version: number;
};
