import { Platform } from "react-native";
import type { SQLiteDatabase } from "expo-sqlite";

const DATABASE_NAME = "deck.db";

let database: SQLiteDatabase | null = null;
let initializationPromise: Promise<SQLiteDatabase> | null = null;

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

    // Configure database journaling.
    await db.execAsync("PRAGMA journal_mode = WAL;");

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

// Returns an initialized database.
export async function getReadyDatabase(): Promise<SQLiteDatabase> {
  const db = await initializeDatabase();

  if (!db) {
    throw new Error("SQLite is unavailable on this platform.");
  }

  return db;
}

// Returns the existing initialized database.
export function getDatabase(): SQLiteDatabase {
  if (!database) {
    throw new Error(
      "Database not initialized. Call initializeDatabase() first.",
    );
  }

  return database;
}
