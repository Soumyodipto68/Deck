import type {
  DocumentRecord,
  FolderRecord,
  DocumentFileType,
} from "../types/document";

// Temporary in-memory storage for browser development.
let documents: DocumentRecord[] = [];
let folders: FolderRecord[] = [];

// -------------------------
// DOCUMENT OPERATIONS
// -------------------------

// Save or update a document.
export function webSaveDocument(document: DocumentRecord): void {
  const uriIndex = documents.findIndex((item) => item.uri === document.uri);

  if (uriIndex !== -1) {
    const existing = documents[uriIndex];
    documents[uriIndex] = {
      ...document,
      id: existing.id,
      dateAdded: existing.dateAdded,
      lastOpenedAt: existing.lastOpenedAt,
      isFavourite: existing.isFavourite,
      folderUri: document.folderUri ?? existing.folderUri,
    };
    return;
  }

  const idIndex = documents.findIndex((item) => item.id === document.id);
  if (idIndex !== -1) {
    const existing = documents[idIndex];
    documents[idIndex] = {
      ...document,
      dateAdded: existing.dateAdded,
      lastOpenedAt: existing.lastOpenedAt,
      isFavourite: existing.isFavourite,
      folderUri: document.folderUri ?? existing.folderUri,
    };
    return;
  }

  documents.push({ ...document });
}

// Get all documents.
export function webGetAllDocuments(): DocumentRecord[] {
  return [...documents].sort((a, b) => b.dateAdded - a.dateAdded);
}

// Search documents by name.
export function webSearchDocuments(query: string): DocumentRecord[] {
  const normalizedQuery = query.trim().toLowerCase();

  return webGetAllDocuments().filter((document) =>
    document.name.toLowerCase().includes(normalizedQuery),
  );
}

// Filter documents by file type.
export function webGetDocumentsByType(
  fileType: DocumentFileType,
): DocumentRecord[] {
  return webGetAllDocuments().filter(
    (document) => document.fileType === fileType,
  );
}

// Get favourite documents.
export function webGetFavouriteDocuments(): DocumentRecord[] {
  return webGetAllDocuments().filter((document) => document.isFavourite);
}

// Toggle favourite status.
export function webToggleFavourite(documentId: string): void {
  documents = documents.map((document) =>
    document.id === documentId
      ? { ...document, isFavourite: !document.isFavourite }
      : document,
  );
}

// Update last opened timestamp.
export function webUpdateLastOpened(documentId: string): void {
  documents = documents.map((document) =>
    document.id === documentId
      ? { ...document, lastOpenedAt: Date.now() }
      : document,
  );
}

// Get recently opened documents.
export function webGetRecentDocuments(limit = 20): DocumentRecord[] {
  return documents
    .filter((document) => document.lastOpenedAt !== null)
    .sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0))
    .slice(0, limit);
}

// Delete a document.
export function webDeleteDocument(documentId: string): void {
  documents = documents.filter((document) => document.id !== documentId);
}

// -------------------------
// FOLDER OPERATIONS
// -------------------------

// Save or update a folder.
export function webSaveFolder(folder: FolderRecord): void {
  const uriIndex = folders.findIndex((item) => item.uri === folder.uri);

  if (uriIndex !== -1) {
    const existing = folders[uriIndex];
    folders[uriIndex] = {
      ...folder,
      id: existing.id,
      dateAdded: existing.dateAdded,
    };
    return;
  }

  const idIndex = folders.findIndex((item) => item.id === folder.id);
  if (idIndex !== -1) {
    const existing = folders[idIndex];
    folders[idIndex] = {
      ...folder,
      uri: existing.uri,
      dateAdded: existing.dateAdded,
    };
    return;
  }

  folders.push({ ...folder });
}

// Get all folders.
export function webGetAllFolders(): FolderRecord[] {
  return [...folders].sort((a, b) => b.dateAdded - a.dateAdded);
}

// Delete a folder.
export function webDeleteFolder(folderId: string): void {
  const folder = folders.find((item) => item.id === folderId);

  folders = folders.filter((item) => item.id !== folderId);

  // Match SQLite's ON DELETE SET NULL behaviour.
  if (folder) {
    documents = documents.map((document) =>
      document.folderUri === folder.uri
        ? { ...document, folderUri: null }
        : document,
    );
  }
}

// -------------------------
// TESTING UTILITIES
// -------------------------

// Clear all temporary browser data.
export function webClearDatabase(): void {
  documents = [];
  folders = [];
}

// Get current in-memory record counts.
export function webGetDatabaseStats() {
  return {
    documentCount: documents.length,
    folderCount: folders.length,
  };
}
