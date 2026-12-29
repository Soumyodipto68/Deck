import { Platform } from "react-native";
import type { SQLiteDatabase } from "expo-sqlite";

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

async function saveNativeDocument(
  db: SQLiteDatabase,
  document: DocumentRecord,
): Promise<void> {
  const existingByUri = await db.getFirstAsync<{ id: string }>(
    "SELECT id FROM documents WHERE uri = ?",
    document.uri,
  );

  if (existingByUri) {
    await db.runAsync(
      `UPDATE documents SET
        name = ?, file_type = ?, mime_type = ?, size = ?,
        modified_at = ?, is_available = ?,
        folder_uri = CASE WHEN ? IS NULL THEN folder_uri ELSE ? END
       WHERE uri = ?`,
      document.name,
      document.fileType,
      document.mimeType,
      document.size,
      document.modifiedAt,
      document.isAvailable ? 1 : 0,
      document.folderUri,
      document.folderUri,
      document.uri,
    );
    return;
  }

  const existingById = await db.getFirstAsync<{ uri: string }>(
    "SELECT uri FROM documents WHERE id = ?",
    document.id,
  );

  if (existingById) {
    await db.runAsync(
      `UPDATE documents SET
        uri = ?, name = ?, file_type = ?, mime_type = ?, size = ?,
        modified_at = ?, is_available = ?,
        folder_uri = CASE WHEN ? IS NULL THEN folder_uri ELSE ? END
       WHERE id = ?`,
      document.uri,
      document.name,
      document.fileType,
      document.mimeType,
      document.size,
      document.modifiedAt,
      document.isAvailable ? 1 : 0,
      document.folderUri,
      document.folderUri,
      document.id,
    );
    return;
  }

  await db.runAsync(
    `INSERT INTO documents (
      id, name, uri, file_type, mime_type, size,
      modified_at, date_added, last_opened_at,
      is_favourite, is_available, folder_uri
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

// Add or update a document.
export async function saveDocument(document: DocumentRecord): Promise<void> {
  if (isWeb) {
    webSaveDocument(document);
    return;
  }

  const db = await getReadyDatabase();
  await saveNativeDocument(db, document);
}

// Atomically add or update multiple documents.
export async function saveDocuments(
  documents: DocumentRecord[],
): Promise<void> {
  if (isWeb) {
    for (const document of documents) {
      webSaveDocument(document);
    }
    return;
  }

  const db = await getReadyDatabase();
  await db.withTransactionAsync(async () => {
    for (const document of documents) {
      await saveNativeDocument(db, document);
    }
  });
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

async function saveNativeFolder(
  db: SQLiteDatabase,
  folder: FolderRecord,
): Promise<void> {
  const existingByUri = await db.getFirstAsync<{ id: string }>(
    "SELECT id FROM folders WHERE uri = ?",
    folder.uri,
  );

  if (existingByUri) {
    await db.runAsync(
      `UPDATE folders
       SET name = ?, is_available = ?
       WHERE uri = ?`,
      folder.name,
      folder.isAvailable ? 1 : 0,
      folder.uri,
    );
    return;
  }

  const existingById = await db.getFirstAsync<{ uri: string }>(
    "SELECT uri FROM folders WHERE id = ?",
    folder.id,
  );

  if (existingById) {
    await db.runAsync(
      `UPDATE folders
       SET name = ?, is_available = ?
       WHERE id = ?`,
      folder.name,
      folder.isAvailable ? 1 : 0,
      folder.id,
    );
    return;
  }

  await db.runAsync(
    `INSERT INTO folders (
      id, name, uri, date_added, is_available
    ) VALUES (?, ?, ?, ?, ?)`,
    folder.id,
    folder.name,
    folder.uri,
    folder.dateAdded,
    folder.isAvailable ? 1 : 0,
  );
}

// Save or update a folder.
export async function saveFolder(folder: FolderRecord): Promise<void> {
  if (isWeb) {
    webSaveFolder(folder);
    return;
  }

  const db = await getReadyDatabase();
  await saveNativeFolder(db, folder);
}

// Atomically add or update multiple folders.
export async function saveFolders(
  folders: FolderRecord[],
): Promise<void> {
  if (isWeb) {
    for (const folder of folders) {
      webSaveFolder(folder);
    }
    return;
  }

  const db = await getReadyDatabase();
  await db.withTransactionAsync(async () => {
    for (const folder of folders) {
      await saveNativeFolder(db, folder);
    }
  });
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
