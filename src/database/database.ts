
import { Platform } from "react-native";
import type { SQLiteDatabase } from "expo-sqlite";

const DATABASE_NAME = "deck.db";

let database: SQLiteDatabase | null = null;
let initializationPromise: Promise<SQLiteDatabase> | null = null;

// -------------------------
// DATABASE SCHEMA TYPES
// -------------------------

interface SQLiteTableInfo {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: string | null;
  pk: number;
}

interface SQLiteIndexInfo {
  seq: number;
  name: string;
  unique: number;
  origin: string;
  partial: number;
}

interface SQLiteForeignKeyInfo {
  id: number;
  seq: number;
  table: string;
  from: string;
  to: string;
  on_update: string;
  on_delete: string;
  match: string;
}

// -------------------------
// DATABASE SCHEMA VERIFICATION
// -------------------------

async function verifyDatabaseSchema(
  db: SQLiteDatabase,
): Promise<void> {
  // Verify folders table columns.
  const folderColumns = await db.getAllAsync<SQLiteTableInfo>(
    "PRAGMA table_info(folders);",
  );

  const requiredFolderColumns = [
    "id",
    "name",
    "uri",
    "date_added",
    "is_available",
  ];

  const actualFolderColumns = folderColumns.map(
    (column) => column.name,
  );

  for (const column of requiredFolderColumns) {
    if (!actualFolderColumns.includes(column)) {
      throw new Error(
        `Database schema error: folders.${column} is missing.`,
      );
    }
  }

  // Verify documents table columns.
  const documentColumns = await db.getAllAsync<SQLiteTableInfo>(
    "PRAGMA table_info(documents);",
  );

  const requiredDocumentColumns = [
    "id",
    "name",
    "uri",
    "file_type",
    "mime_type",
    "size",
    "modified_at",
    "date_added",
    "last_opened_at",
    "is_favourite",
    "is_available",
    "folder_uri",
  ];

  const actualDocumentColumns = documentColumns.map(
    (column) => column.name,
  );

  for (const column of requiredDocumentColumns) {
    if (!actualDocumentColumns.includes(column)) {
      throw new Error(
        `Database schema error: documents.${column} is missing.`,
      );
    }
  }

  // Verify document indexes.
  const indexes = await db.getAllAsync<SQLiteIndexInfo>(
    "PRAGMA index_list(documents);",
  );

  const actualIndexNames = indexes.map(
    (index) => index.name,
  );

  const requiredIndexes = [
    "idx_documents_file_type",
    "idx_documents_last_opened",
    "idx_documents_favourite",
    "idx_documents_folder",
    "idx_documents_availability",
  ];

  for (const indexName of requiredIndexes) {
    if (!actualIndexNames.includes(indexName)) {
      throw new Error(
        `Database schema error: index ${indexName} is missing.`,
      );
    }
  }

  // Verify folder foreign-key relationship.
  const foreignKeys =
    await db.getAllAsync<SQLiteForeignKeyInfo>(
      "PRAGMA foreign_key_list(documents);",
    );

  const folderForeignKey = foreignKeys.find(
    (foreignKey) =>
      foreignKey.table === "folders" &&
      foreignKey.from === "folder_uri" &&
      foreignKey.to === "uri",
  );

  if (!folderForeignKey) {
    throw new Error(
      "Database schema error: documents.folder_uri foreign key is missing.",
    );
  }

  if (folderForeignKey.on_delete.toUpperCase() !== "SET NULL") {
    throw new Error(
      "Database schema error: folder foreign key must use ON DELETE SET NULL.",
    );
  }

  console.log("Deck database schema verification passed.");
}

// -------------------------
// DATABASE INITIALIZATION
// -------------------------

export async function initializeDatabase(): Promise<SQLiteDatabase | null> {
  if (Platform.OS === "web") {
    console.log("Deck: SQLite initialization skipped on web.");
    return null;
  }

  if (database) {
    return database;
  }

  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async (): Promise<SQLiteDatabase> => {
    const SQLite = await import("expo-sqlite");

    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    // Enable foreign-key enforcement.
    await db.execAsync("PRAGMA foreign_keys = ON;");

    // Verify foreign-key enforcement.
    const foreignKeyStatus = await db.getFirstAsync<{
      foreign_keys: number;
    }>("PRAGMA foreign_keys;");

    if (foreignKeyStatus?.foreign_keys !== 1) {
      throw new Error(
        "SQLite foreign-key enforcement could not be enabled.",
      );
    }

    // Configure and verify WAL persistence.
    await db.execAsync("PRAGMA journal_mode = WAL;");
    const journalMode = await db.getFirstAsync<{ journal_mode: string }>(
      "PRAGMA journal_mode;",
    );

    if (journalMode?.journal_mode.toUpperCase() !== "WAL") {
      throw new Error(
        "SQLite WAL journal mode could not be enabled.",
      );
    }

    // Create database tables and indexes.
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS folders (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        uri TEXT NOT NULL UNIQUE,
        date_added INTEGER NOT NULL,
        is_available INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        uri TEXT NOT NULL UNIQUE,
        file_type TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size INTEGER NOT NULL DEFAULT 0,
        modified_at INTEGER,
        date_added INTEGER NOT NULL,
        last_opened_at INTEGER,
        is_favourite INTEGER NOT NULL DEFAULT 0,
        is_available INTEGER NOT NULL DEFAULT 1,
        folder_uri TEXT,
        FOREIGN KEY (folder_uri)
          REFERENCES folders(uri)
          ON DELETE SET NULL
      );

      CREATE INDEX IF NOT EXISTS idx_documents_file_type
        ON documents(file_type);

      CREATE INDEX IF NOT EXISTS idx_documents_last_opened
        ON documents(last_opened_at);

      CREATE INDEX IF NOT EXISTS idx_documents_favourite
        ON documents(is_favourite);

      CREATE INDEX IF NOT EXISTS idx_documents_folder
        ON documents(folder_uri);

      CREATE INDEX IF NOT EXISTS idx_documents_availability
        ON documents(is_available);
    `);

    // Verify the database schema after creation.
    await verifyDatabaseSchema(db);

    // Track the schema version so future migrations can be applied safely.
    const schemaStatus = await db.getFirstAsync<{ user_version: number }>(
      "PRAGMA user_version;",
    );

    if (!schemaStatus || schemaStatus.user_version === 0) {
      await db.execAsync("PRAGMA user_version = 1;");
    }

    database = db;

    console.log("Deck database initialized successfully.");

    return db;
  })();

  try {
    return await initializationPromise;
  } catch (error) {
    initializationPromise = null;
    throw error;
  }
}

// -------------------------
// DATABASE ACCESS
// -------------------------

export async function getReadyDatabase(): Promise<SQLiteDatabase> {
  const db = await initializeDatabase();

  if (!db) {
    throw new Error("SQLite is unavailable on this platform.");
  }

  return db;
}

export async function runDatabaseTransaction(
  task: (db: SQLiteDatabase) => Promise<void>,
): Promise<void> {
  const db = await getReadyDatabase();
  await db.withTransactionAsync(async () => {
    await task(db);
  });
}

export function getDatabase(): SQLiteDatabase {
  if (!database) {
    throw new Error(
      "Database not initialized. Call initializeDatabase() first.",
    );
  }

  return database;
}
