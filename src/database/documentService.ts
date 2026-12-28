import { Platform } from "react-native";

import { getReadyDatabase } from "./database";

import {
  webSaveDocument,
  webGetAllDocuments,
  webSearchDocuments,
  webGetDocumentsByType,
  webGetFavouriteDocuments,
  webToggleFavourite,
  webUpdateLastOpened,
  webGetRecentDocuments,
  webDeleteDocument,
  webSaveFolder,
  webGetAllFolders,
  webDeleteFolder,
} from "./webDatabase";

import type {
  DocumentRecord,
  FolderRecord,
  DocumentFileType,
} from "../types/document";

// -------------------------
// SQLITE ROW TYPES
// -------------------------

interface SQLiteDocumentRow {
  id: string;
  name: string;
  uri: string;
  file_type: DocumentFileType;
  mime_type: string;
  size: number;
  modified_at: number | null;
  date_added: number;
  last_opened_at: number | null;
  is_favourite: number;
  is_available: number;
  folder_uri: string | null;
}

interface SQLiteFolderRow {
  id: string;
  name: string;
  uri: string;
  date_added: number;
  is_available: number;
}

// Platform check.
const isWeb = Platform.OS === "web";

// -------------------------
// SQLITE MAPPERS
// -------------------------

function mapDocument(row: SQLiteDocumentRow): DocumentRecord {
  return {
    id: row.id,
    name: row.name,
    uri: row.uri,
    fileType: row.file_type,
    mimeType: row.mime_type,
    size: row.size,
    modifiedAt: row.modified_at,
    dateAdded: row.date_added,
    lastOpenedAt: row.last_opened_at,
    isFavourite: Boolean(row.is_favourite),
    isAvailable: Boolean(row.is_available),
    folderUri: row.folder_uri,
  };
}

function mapFolder(row: SQLiteFolderRow): FolderRecord {
  return {
    id: row.id,
    name: row.name,
    uri: row.uri,
    dateAdded: row.date_added,
    isAvailable: Boolean(row.is_available),
  };
}

// -------------------------
// DOCUMENT OPERATIONS
// -------------------------

// Add or update a document.
export async function saveDocument(document: DocumentRecord): Promise<void> {
  if (isWeb) {
    webSaveDocument(document);
    return;
  }

  const db = await getReadyDatabase();

  await db.runAsync(
    `INSERT INTO documents (
      id, name, uri, file_type, mime_type, size,
      modified_at, date_added, last_opened_at,
      is_favourite, is_available, folder_uri
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(uri) DO UPDATE SET
      id = excluded.id,
      name = excluded.name,
      file_type = excluded.file_type,
      mime_type = excluded.mime_type,
      size = excluded.size,
      modified_at = excluded.modified_at,
      date_added = excluded.date_added,
      last_opened_at = excluded.last_opened_at,
      is_favourite = excluded.is_favourite,
      is_available = excluded.is_available,
      folder_uri = excluded.folder_uri`,
    document.id,
    document.name,
    document.uri,
    document.fileType,
    document.mimeType,
    document.size,
    document.modifiedAt,
    document.dateAdded,
    document.lastOpenedAt,
    document.isFavourite ? 1 : 0,
    document.isAvailable ? 1 : 0,
    document.folderUri,
  );
}

// Get all documents.
export async function getAllDocuments(): Promise<DocumentRecord[]> {
  if (isWeb) {
    return webGetAllDocuments();
  }

  const db = await getReadyDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents ORDER BY date_added DESC`,
  )) as SQLiteDocumentRow[];

  return rows.map(mapDocument);
}

// Search documents by name.
export async function searchDocuments(
  query: string,
): Promise<DocumentRecord[]> {
  if (isWeb) {
    return webSearchDocuments(query);
  }

  const db = await getReadyDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE name LIKE ?
     ORDER BY date_added DESC`,
    `%${query}%`,
  )) as SQLiteDocumentRow[];

  return rows.map(mapDocument);
}

// Filter documents by file type.
export async function getDocumentsByType(
  fileType: DocumentFileType,
): Promise<DocumentRecord[]> {
  if (isWeb) {
    return webGetDocumentsByType(fileType);
  }

  const db = await getReadyDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE file_type = ?
     ORDER BY date_added DESC`,
    fileType,
  )) as SQLiteDocumentRow[];

  return rows.map(mapDocument);
}

// Get favourite documents.
export async function getFavouriteDocuments(): Promise<DocumentRecord[]> {
  if (isWeb) {
    return webGetFavouriteDocuments();
  }

  const db = await getReadyDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE is_favourite = 1
     ORDER BY date_added DESC`,
  )) as SQLiteDocumentRow[];

  return rows.map(mapDocument);
}

// Toggle favourite status.
export async function toggleFavourite(documentId: string): Promise<void> {
  if (isWeb) {
    webToggleFavourite(documentId);
    return;
  }

  const db = await getReadyDatabase();

  await db.runAsync(
    `UPDATE documents
     SET is_favourite = CASE
       WHEN is_favourite = 1 THEN 0
       ELSE 1
     END
     WHERE id = ?`,
    documentId,
  );
}

// Update last opened timestamp.
export async function updateLastOpened(documentId: string): Promise<void> {
  if (isWeb) {
    webUpdateLastOpened(documentId);
    return;
  }

  const db = await getReadyDatabase();

  await db.runAsync(
    `UPDATE documents
     SET last_opened_at = ?
     WHERE id = ?`,
    Date.now(),
    documentId,
  );
}

// Get recently opened documents.
export async function getRecentDocuments(
  limit = 20,
): Promise<DocumentRecord[]> {
  if (!Number.isSafeInteger(limit) || limit < 0) {
    throw new RangeError(
      "Recent document limit must be a non-negative integer.",
    );
  }

  if (isWeb) {
    return webGetRecentDocuments(limit);
  }

  const db = await getReadyDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE last_opened_at IS NOT NULL
     ORDER BY last_opened_at DESC
     LIMIT ?`,
    limit,
  )) as SQLiteDocumentRow[];

  return rows.map(mapDocument);
}

// Delete a document.
export async function deleteDocument(documentId: string): Promise<void> {
  if (isWeb) {
    webDeleteDocument(documentId);
    return;
  }

  const db = await getReadyDatabase();

  await db.runAsync(`DELETE FROM documents WHERE id = ?`, documentId);
}

// -------------------------
// FOLDER OPERATIONS
// -------------------------

// Save or update a folder.
export async function saveFolder(folder: FolderRecord): Promise<void> {
  if (isWeb) {
    webSaveFolder(folder);
    return;
  }

  const db = await getReadyDatabase();

  await db.runAsync(
    `INSERT INTO folders (
      id, name, uri, date_added, is_available
    ) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(uri) DO UPDATE SET
      id = excluded.id,
      name = excluded.name,
      date_added = excluded.date_added,
      is_available = excluded.is_available`,
    folder.id,
    folder.name,
    folder.uri,
    folder.dateAdded,
    folder.isAvailable ? 1 : 0,
  );
}

// Get all folders.
export async function getAllFolders(): Promise<FolderRecord[]> {
  if (isWeb) {
    return webGetAllFolders();
  }

  const db = await getReadyDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM folders ORDER BY date_added DESC`,
  )) as SQLiteFolderRow[];

  return rows.map(mapFolder);
}

// Delete a folder.
// Removes only its database record.
// Associated documents are preserved by ON DELETE SET NULL.
export async function deleteFolder(folderId: string): Promise<void> {
  if (isWeb) {
    webDeleteFolder(folderId);
    return;
  }

  const db = await getReadyDatabase();

  await db.runAsync(`DELETE FROM folders WHERE id = ?`, folderId);
}
