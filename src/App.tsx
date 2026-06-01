import { useEffect, useMemo, useRef, useState } from "react";
import { parseSeededProviders } from "./lib/env";
import { createEmptyDocument } from "./lib/constants";
import { loadReportDocument, saveReportDocument } from "./lib/storage";
import { markdownToHtml } from "./lib/markdown";
import { htmlToDocumentHtml } from "./lib/html-import";
import { buildExportHtml, buildPrintHtml } from "./lib/export-html";
import { detectArtifactKind } from "./lib/content-detection";
import { tableTextToHtml } from "./lib/table-format";
import { normalizeEditorHtml } from "./lib/html-normalize";
import { buildArtifactWidgetNode, renderArtifactWidgetsForExport } from "./editor/artifact-widget-utils";
import { useReportEditor } from "./editor/use-report-editor";
import type { GenerateResult } from "./lib/ai/types";
import type { ReportDocument } from "./types";
import type { WorkspaceDocumentEntry } from "./types";
import {
  deleteWorkspaceDocument,
  openWorkspaceDirectory,
  readWorkspaceDocument,
  scanWorkspaceDocuments,
  writeWorkspaceDocument
} from "./lib/workspace";
import { DocumentToolbar } from "./components/document-toolbar";
import { DocumentShell } from "./components/document-shell";
import { AiPanel } from "./components/ai-panel";
import { ImageInpaintDialog } from "./components/image-inpaint-dialog";
import { WorkspacePanel } from "./components/workspace-panel";

type ImageEditTarget = {
  getPos: () => number;
  content: string;
  title?: string;
};

function toDocument(contentHtml: string, title: string, existing?: ReportDocument): ReportDocument {
  return {
    ...(existing ?? createEmptyDocument()),
    title,
    contentHtml: normalizeEditorHtml(contentHtml),
    savedAt: new Date().toISOString()
  };
}

function readBrowserFileText(file: File): Promise<string> {
  if (typeof file.text === "function") {
    return file.text();
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

function readTextFile(accept: string): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }

      resolve(await readBrowserFileText(file));
    };
    input.click();
  });
}

export default function App() {
  const providers = useMemo(() => parseSeededProviders(import.meta.env), []);
  const [documentTitle, setDocumentTitle] = useState("未命名文档");
  const [contentHtml, setContentHtml] = useState(createEmptyDocument().contentHtml);
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>();
  const [isAiPanelVisible, setIsAiPanelVisible] = useState(true);
  const [imageEditTarget, setImageEditTarget] = useState<ImageEditTarget | null>(null);
  const [workspaceDirectory, setWorkspaceDirectory] = useState<FileSystemDirectoryHandle | null>(null);
  const [workspaceEntries, setWorkspaceEntries] = useState<WorkspaceDocumentEntry[]>([]);
  const [activeWorkspaceEntry, setActiveWorkspaceEntry] = useState<WorkspaceDocumentEntry | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const documentRef = useRef<ReportDocument>(createEmptyDocument());

  const editor = useReportEditor({
    initialContent: contentHtml,
    onUpdate: (nextHtml) => {
      setContentHtml(nextHtml);
    }
  });

  useEffect(() => {
    let isMounted = true;
    loadReportDocument().then((stored) => {
      if (!isMounted || !stored) {
        return;
      }

      documentRef.current = stored;
      setDocumentTitle(stored.title);
      setContentHtml(stored.contentHtml);
      setLastSavedAt(stored.savedAt);
      editor?.commands.setContent(stored.contentHtml);
    });

    return () => {
      isMounted = false;
    };
  }, [editor]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (!editor) {
        return;
      }

      const nextDocument = toDocument(editor.getHTML(), documentTitle, documentRef.current);
      documentRef.current = nextDocument;
      const savePromise = activeWorkspaceEntry
        ? writeWorkspaceDocument(activeWorkspaceEntry, nextDocument)
        : saveReportDocument(nextDocument);
      savePromise.then(() => setLastSavedAt(nextDocument.savedAt));
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [activeWorkspaceEntry, contentHtml, documentTitle, editor]);

  useEffect(() => {
    const handleImageEdit = (event: Event) => {
      const detail = (event as CustomEvent<ImageEditTarget>).detail;
      setImageEditTarget(detail);
    };

    window.addEventListener("reportcraft:image-edit", handleImageEdit);
    return () => window.removeEventListener("reportcraft:image-edit", handleImageEdit);
  }, []);

  const saveDocument = async () => {
    const nextDocument = toDocument(editor?.getHTML() ?? contentHtml, documentTitle, documentRef.current);
    documentRef.current = nextDocument;
    if (activeWorkspaceEntry) {
      await writeWorkspaceDocument(activeWorkspaceEntry, nextDocument);
      if (workspaceDirectory) {
        setWorkspaceEntries(await scanWorkspaceDocuments(workspaceDirectory));
      }
    } else {
      await saveReportDocument(nextDocument);
    }
    setLastSavedAt(nextDocument.savedAt);
  };

  const openDocument = async () => {
    const raw = await readTextFile(".json,.report.json");
    if (!raw) {
      return;
    }

    const parsed = JSON.parse(raw) as ReportDocument;
    documentRef.current = parsed;
    setDocumentTitle(parsed.title);
    setContentHtml(normalizeEditorHtml(parsed.contentHtml));
    setLastSavedAt(parsed.savedAt);
    editor?.commands.setContent(normalizeEditorHtml(parsed.contentHtml));
  };

  const openWorkspace = async () => {
    try {
      setWorkspaceError(null);
      const directory = await openWorkspaceDirectory();
      setWorkspaceDirectory(directory);
      const entries = await scanWorkspaceDocuments(directory);
      setWorkspaceEntries(entries);
      setActiveWorkspaceEntry(null);
    } catch (error) {
      setWorkspaceError(error instanceof Error ? error.message : "打开工作区失败。");
    }
  };

  const openWorkspaceEntry = async (entry: WorkspaceDocumentEntry) => {
    try {
      setWorkspaceError(null);
      const document = await readWorkspaceDocument(entry);
      documentRef.current = document;
      setActiveWorkspaceEntry(entry);
      setDocumentTitle(document.title);
      setContentHtml(normalizeEditorHtml(document.contentHtml));
      setLastSavedAt(document.savedAt);
      editor?.commands.setContent(normalizeEditorHtml(document.contentHtml));
    } catch (error) {
      setWorkspaceError(error instanceof Error ? error.message : "打开文档失败。");
    }
  };

  const deleteWorkspaceEntry = async (entry: WorkspaceDocumentEntry) => {
    if (!workspaceDirectory) {
      return;
    }

    const confirmed = window.confirm(`确认永久删除 ${entry.name} 吗？这个操作会真的删除本地文件。`);
    if (!confirmed) {
      return;
    }

    try {
      setWorkspaceError(null);
      await deleteWorkspaceDocument(workspaceDirectory, entry);
      const entries = await scanWorkspaceDocuments(workspaceDirectory);
      setWorkspaceEntries(entries);
      if (activeWorkspaceEntry?.name === entry.name) {
        setActiveWorkspaceEntry(null);
      }
    } catch (error) {
      setWorkspaceError(error instanceof Error ? error.message : "删除文档失败。");
    }
  };

  const importMarkdown = async () => {
    const raw = await readTextFile(".md,.markdown,.txt");
    if (!raw) {
      return;
    }

    const html = markdownToHtml(raw);
    editor?.commands.setContent(html);
    setContentHtml(html);
  };

  const importHtml = async () => {
    const raw = await readTextFile(".html,.htm,.txt");
    if (!raw) {
      return;
    }

    const html = htmlToDocumentHtml(raw);
    editor?.commands.setContent(html);
    setContentHtml(html);
  };

  const exportHtml = () => {
    const finalHtml = buildExportHtml({
      title: documentTitle,
      bodyHtml: normalizeEditorHtml(renderArtifactWidgetsForExport(editor?.getHTML() ?? contentHtml))
    });
    const blob = new Blob([finalHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${documentTitle || "reportcraft"}.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const finalHtml = buildPrintHtml({
      title: documentTitle,
      bodyHtml: normalizeEditorHtml(renderArtifactWidgetsForExport(editor?.getHTML() ?? contentHtml))
    });
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      return;
    }
    printWindow.document.open();
    printWindow.document.write(finalHtml);
    printWindow.document.close();
    printWindow.focus();
    printWindow.setTimeout(() => printWindow.print(), 300);
  };

  const insertResult = (result: GenerateResult) => {
    const kind = result.kind === "text" ? detectArtifactKind(result.content) : result.kind;
    const normalized =
      kind === "table" && !result.content.trim().startsWith("<table")
        ? tableTextToHtml(result.content)
        : result.content;
    editor
      ?.chain()
      .focus()
      .insertContent(
        buildArtifactWidgetNode({
          kind,
          content: normalized
        })
      )
      .run();
  };

  return (
    <div className="app-shell">
      <div className="page-glow page-glow--left" />
      <div className="page-glow page-glow--right" />
      <main className="workspace">
        <DocumentToolbar
          editor={editor}
          documentTitle={documentTitle}
          onTitleChange={setDocumentTitle}
          onSave={saveDocument}
          onOpen={openDocument}
          onImportMarkdown={importMarkdown}
          onImportHtml={importHtml}
          onExport={exportHtml}
          onExportPdf={exportPdf}
          isAiPanelVisible={isAiPanelVisible}
          onToggleAiPanel={() => setIsAiPanelVisible((current) => !current)}
        />
        <div className={isAiPanelVisible ? "workspace__body" : "workspace__body workspace__body--wide"}>
          <WorkspacePanel
            directoryName={workspaceDirectory?.name}
            entries={workspaceEntries}
            activeName={activeWorkspaceEntry?.name}
            error={workspaceError}
            onOpenWorkspace={openWorkspace}
            onOpenEntry={openWorkspaceEntry}
            onDeleteEntry={deleteWorkspaceEntry}
          />
          <DocumentShell editor={editor} lastSavedAt={lastSavedAt} />
          {isAiPanelVisible ? (
            <AiPanel
              providers={providers}
              onInsertResult={insertResult}
              onHide={() => setIsAiPanelVisible(false)}
            />
          ) : null}
        </div>
      </main>
      <ImageInpaintDialog
        open={Boolean(imageEditTarget)}
        providers={providers}
        target={imageEditTarget}
        onClose={() => setImageEditTarget(null)}
        onApply={(content) => {
          if (!editor || !imageEditTarget) {
            return;
          }

          editor
            .chain()
            .focus()
            .command(({ tr }) => {
              tr.setNodeMarkup(imageEditTarget.getPos(), undefined, {
                kind: "image",
                content,
                title: imageEditTarget.title ?? ""
              });
              return true;
            })
            .run();
          setImageEditTarget(null);
        }}
      />
    </div>
  );
}
