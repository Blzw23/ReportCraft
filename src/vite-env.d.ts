/// <reference types="vite/client" />
/// <reference types="vitest/globals" />

interface Window {
  showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>;
}

type FileSystemHandleKind = "file" | "directory";

interface FileSystemHandle {
  kind: FileSystemHandleKind;
  name: string;
}

interface FileSystemFileHandle extends FileSystemHandle {
  kind: "file";
  getFile: () => Promise<File>;
  createWritable: () => Promise<FileSystemWritableFileStream>;
}

interface FileSystemDirectoryHandle extends FileSystemHandle {
  kind: "directory";
  values: () => AsyncIterable<FileSystemHandle>;
  removeEntry: (name: string, options?: { recursive?: boolean }) => Promise<void>;
}

interface FileSystemWritableFileStream extends WritableStream {
  write: (data: BlobPart) => Promise<void>;
  close: () => Promise<void>;
}
