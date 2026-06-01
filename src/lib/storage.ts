import type { ReportDocument } from "../types";
import { normalizeEditorHtml } from "./html-normalize";

const STORAGE_KEY = "reportcraft.document";
const DB_NAME = "reportcraft";
const DB_VERSION = 1;
const DOCUMENT_STORE = "documents";
const CURRENT_DOCUMENT_ID = "current";

function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  const candidate = window.localStorage;
  if (!candidate || typeof candidate.getItem !== "function") {
    return null;
  }

  return candidate;
}

export function saveReportToStorage(document: ReportDocument) {
  getStorage()?.setItem(STORAGE_KEY, JSON.stringify(document));
}

export function loadReportFromStorage(): ReportDocument | null {
  const raw = getStorage()?.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as ReportDocument;
    return {
      ...parsed,
      contentHtml: normalizeEditorHtml(parsed.contentHtml ?? "")
    };
  } catch {
    return null;
  }
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(DOCUMENT_STORE)) {
        database.createObjectStore(DOCUMENT_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveReportDocument(document: ReportDocument): Promise<void> {
  const database = await openDatabase();
  if (!database) {
    saveReportToStorage(document);
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE, "readwrite");
    transaction.objectStore(DOCUMENT_STORE).put(document, CURRENT_DOCUMENT_ID);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  database.close();
}

export async function loadReportDocument(): Promise<ReportDocument | null> {
  const database = await openDatabase();
  if (!database) {
    return loadReportFromStorage();
  }

  const document = await new Promise<ReportDocument | null>((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE, "readonly");
    const request = transaction.objectStore(DOCUMENT_STORE).get(CURRENT_DOCUMENT_ID);
    request.onsuccess = () => resolve((request.result as ReportDocument | undefined) ?? null);
    request.onerror = () => reject(request.error);
  });
  database.close();

  if (document) {
    return {
      ...document,
      contentHtml: normalizeEditorHtml(document.contentHtml ?? "")
    };
  }

  const legacy = loadReportFromStorage();
  if (legacy) {
    await saveReportDocument(legacy);
  }
  return legacy;
}

export function serializeReport(document: ReportDocument): string {
  return JSON.stringify(document, null, 2);
}

export function deserializeReport(raw: string): ReportDocument {
  const parsed = JSON.parse(raw) as ReportDocument;
  return {
    ...parsed,
    contentHtml: normalizeEditorHtml(parsed.contentHtml ?? "")
  };
}
