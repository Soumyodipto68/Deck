import { Platform } from "react-native";

const DATABASE_NAME = "deck.db";

let database: any = null;
let initializationPromise: Promise<any> | null = null;

export async function initializeDatabase() {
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

  initializationPromise = (async () => {
    const SQLite = await import("expo-sqlite");

    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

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

    return database;
  })();

  try {
    return await initializationPromise;
  } catch (error) {
    initializationPromise = null;
    throw error;
  }
}

export function getDatabase() {
  if (!database) {
    throw new Error(
      "Database not initialized. Call initializeDatabase() first."
    );
  }

  return database;
}
