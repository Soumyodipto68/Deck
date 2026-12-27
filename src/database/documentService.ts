import { getDatabase } from "./database";
import type {
  DocumentRecord,
  FolderRecord,
  DocumentFileType,
} from "../types/document";

// Convert SQLite rows into TypeScript document records.
function mapDocument(row: any): DocumentRecord {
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

// Convert SQLite rows into TypeScript folder records.
function mapFolder(row: any): FolderRecord {
  return {
    id: row.id,
    name: row.name,
    uri: row.uri,
    dateAdded: row.date_added,
    isAvailable: Boolean(row.is_available),
  };
}

// Add or update a document.
export async function saveDocument(
  document: DocumentRecord
): Promise<void> {
  const db = getDatabase();

  await db.runAsync(
    `INSERT OR REPLACE INTO documents (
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
    document.folderUri
  );
}

// Get all documents.
export async function getAllDocuments(): Promise<DocumentRecord[]> {
  const db = getDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents ORDER BY date_added DESC`
  )) as any[];

  return rows.map(mapDocument);
}

// Search documents by name.
export async function searchDocuments(
  query: string
): Promise<DocumentRecord[]> {
  const db = getDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE name LIKE ?
     ORDER BY date_added DESC`,
    `%${query}%`
  )) as any[];

  return rows.map(mapDocument);
}

// Filter documents by file type.
export async function getDocumentsByType(
  fileType: DocumentFileType
): Promise<DocumentRecord[]> {
  const db = getDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE file_type = ?
     ORDER BY date_added DESC`,
    fileType
  )) as any[];

  return rows.map(mapDocument);
}

// Get favourite documents.
export async function getFavouriteDocuments(): Promise<DocumentRecord[]> {
  const db = getDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE is_favourite = 1
     ORDER BY date_added DESC`
  )) as any[];

  return rows.map(mapDocument);
}

// Toggle favourite status.
export async function toggleFavourite(
  documentId: string
): Promise<void> {
  const db = getDatabase();

  await db.runAsync(
    `UPDATE documents
     SET is_favourite = CASE
       WHEN is_favourite = 1 THEN 0
       ELSE 1
     END
     WHERE id = ?`,
    documentId
  );
}

// Update last opened timestamp.
export async function updateLastOpened(
  documentId: string
): Promise<void> {
  const db = getDatabase();

  await db.runAsync(
    `UPDATE documents
     SET last_opened_at = ?
     WHERE id = ?`,
    Date.now(),
    documentId
  );
}

// Get recently opened documents.
export async function getRecentDocuments(
  limit = 20
): Promise<DocumentRecord[]> {
  const db = getDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM documents
     WHERE last_opened_at IS NOT NULL
     ORDER BY last_opened_at DESC
     LIMIT ?`,
    limit
  )) as any[];

  return rows.map(mapDocument);
}

// Delete a document.
export async function deleteDocument(
  documentId: string
): Promise<void> {
  const db = getDatabase();

  await db.runAsync(
    `DELETE FROM documents WHERE id = ?`,
    documentId
  );
}

// Save a folder.
export async function saveFolder(
  folder: FolderRecord
): Promise<void> {
  const db = getDatabase();

  await db.runAsync(
    `INSERT OR REPLACE INTO folders (
      id, name, uri, date_added, is_available
    ) VALUES (?, ?, ?, ?, ?)`,
    folder.id,
    folder.name,
    folder.uri,
    folder.dateAdded,
    folder.isAvailable ? 1 : 0
  );
}

// Get all folders.
export async function getAllFolders(): Promise<FolderRecord[]> {
  const db = getDatabase();

  const rows = (await db.getAllAsync(
    `SELECT * FROM folders ORDER BY date_added DESC`
  )) as any[];

  return rows.map(mapFolder);
}

// Delete a folder.
export async function deleteFolder(
  folderId: string
): Promise<void> {
  const db = getDatabase();

  await db.runAsync(
    `DELETE FROM folders WHERE id = ?`,
    folderId
  );
}
