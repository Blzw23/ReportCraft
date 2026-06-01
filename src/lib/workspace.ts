import type { ReportDocument, WorkspaceDocumentEntry } from "../types";
import { deserializeReport, serializeReport } from "./storage";

export function supportsWorkspaceDirectory(): boolean {
  return typeof window !== "undefined" && typeof window.showDirectoryPicker === "function";
}

export async function openWorkspaceDirectory(): Promise<FileSystemDirectoryHandle> {
  if (!supportsWorkspaceDirectory() || !window.showDirectoryPicker) {
    throw new Error("当前浏览器不支持打开本地工作区目录。请使用 Chrome 或 Edge。");
  }

  return window.showDirectoryPicker();
}

export async function scanWorkspaceDocuments(directory: FileSystemDirectoryHandle): Promise<WorkspaceDocumentEntry[]> {
  const entries: WorkspaceDocumentEntry[] = [];

  async function visit(currentDirectory: FileSystemDirectoryHandle, parentPath = "") {
    for await (const handle of currentDirectory.values()) {
      const nextPath = parentPath ? `${parentPath}/${handle.name}` : handle.name;
      if (handle.kind === "directory") {
        await visit(handle as FileSystemDirectoryHandle, nextPath);
        continue;
      }

      if (!handle.name.endsWith(".report.json")) {
        continue;
      }

      const fileHandle = handle as FileSystemFileHandle;
      try {
        const document = deserializeReport(await (await fileHandle.getFile()).text());
        entries.push({
          name: fileHandle.name,
          path: nextPath,
          title: document.title || fileHandle.name.replace(/\.report\.json$/, ""),
          savedAt: document.savedAt,
          handle: fileHandle
        });
      } catch {
        entries.push({
          name: fileHandle.name,
          path: nextPath,
          title: fileHandle.name.replace(/\.report\.json$/, ""),
          handle: fileHandle
        });
      }
    }
  }

  await visit(directory);

  return entries.sort((left, right) => (right.savedAt ?? "").localeCompare(left.savedAt ?? ""));
}

export async function readWorkspaceDocument(entry: WorkspaceDocumentEntry): Promise<ReportDocument> {
  const file = await entry.handle.getFile();
  return deserializeReport(await file.text());
}

export async function writeWorkspaceDocument(entry: WorkspaceDocumentEntry, document: ReportDocument): Promise<void> {
  const writable = await entry.handle.createWritable();
  await writable.write(serializeReport(document));
  await writable.close();
}

export async function deleteWorkspaceDocument(
  directory: FileSystemDirectoryHandle,
  entry: WorkspaceDocumentEntry
): Promise<void> {
  await directory.removeEntry(entry.name);
}
