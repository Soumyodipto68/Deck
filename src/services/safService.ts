import { Platform } from "react-native";
import { Directory } from "expo-file-system";

import { getAllFolders, saveFolder } from "../database/documentService";
import type { FolderRecord } from "../types/document";

export type SafFolderPickResult =
  | { status: "picked"; folder: FolderRecord; duplicate: boolean }
  | { status: "cancelled" }
  | { status: "unsupported" }
  | { status: "error"; message: string };

export type SafFolderRevalidationResult =
  | { status: "accessible"; folder: FolderRecord }
  | {
      status: "inaccessible";
      folder: FolderRecord;
      reason: "invalid_uri" | "directory_unavailable" | "provider_error" | "database_error";
    }
  | { status: "unsupported" };

export type SafFolderRevalidationSummary = {
  checked: number;
  accessible: number;
  inaccessible: number;
};

function isPickerCancellation(error: unknown): boolean {
  const record =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; message?: unknown })
      : {};

  const message =
    typeof record.message === "string"
      ? record.message.toLowerCase()
      : "";
  const code =
    record.code !== undefined ? String(record.code).toLowerCase() : "";

  return (
    code.includes("cancel") ||
    message.includes("cancelled") ||
    message.includes("canceled")
  );
}

function getFolderName(directory: Directory): string {
  const name = directory.name.trim();

  if (name && name !== "tree" && name !== "document") {
    const lastColonIndex = name.lastIndexOf(":");
    if (lastColonIndex >= 0) {
      return name.slice(lastColonIndex + 1).trim() || "Selected folder";
    }

    return name;
  }

  return "Selected folder";
}

export async function pickAndSaveAndroidFolder(): Promise<SafFolderPickResult> {
  if (Platform.OS !== "android") {
    return { status: "unsupported" };
  }

  try {
    const directory = await Directory.pickDirectoryAsync();
    const uri = directory.uri.trim();

    if (!uri) {
      return {
        status: "error",
        message: "The selected folder did not provide a valid URI.",
      };
    }

    const existingFolders = await getAllFolders();
    const duplicate = existingFolders.some(
      (folder) => folder.uri === uri,
    );

    const folder: FolderRecord = {
      id: uri,
      name: getFolderName(directory),
      uri,
      dateAdded: Date.now(),
      isAvailable: true,
    };

    await saveFolder(folder);

    return { status: "picked", folder, duplicate };
  } catch (error) {
    if (isPickerCancellation(error)) {
      return { status: "cancelled" };
    }

    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "An unknown folder selection error occurred.",
    };
  }
}

export async function revalidateFolder(
  folder: FolderRecord,
): Promise<SafFolderRevalidationResult> {
  if (Platform.OS !== "android") {
    return { status: "unsupported" };
  }

  const uri = folder.uri.trim();

  if (!uri) {
    const inaccessibleFolder: FolderRecord = {
      ...folder,
      isAvailable: false,
    };

    try {
      await saveFolder(inaccessibleFolder);
    } catch {
      return {
        status: "inaccessible",
        folder: inaccessibleFolder,
        reason: "database_error",
      };
    }

    return {
      status: "inaccessible",
      folder: inaccessibleFolder,
      reason: "invalid_uri",
    };
  }

  try {
    const directory = new Directory(uri);

    if (!directory.exists) {
      const inaccessibleFolder: FolderRecord = {
        ...folder,
        isAvailable: false,
      };

      await saveFolder(inaccessibleFolder);

      return {
        status: "inaccessible",
        folder: inaccessibleFolder,
        reason: "directory_unavailable",
      };
    }

    directory.list();

    const accessibleFolder: FolderRecord = {
      ...folder,
      isAvailable: true,
    };

    await saveFolder(accessibleFolder);

    return { status: "accessible", folder: accessibleFolder };
  } catch (error) {
    const inaccessibleFolder: FolderRecord = {
      ...folder,
      isAvailable: false,
    };

    try {
      await saveFolder(inaccessibleFolder);
    } catch {
      return {
        status: "inaccessible",
        folder: inaccessibleFolder,
        reason: "database_error",
      };
    }

    const message =
      error instanceof Error ? error.message : "";

    return {
      status: "inaccessible",
      folder: inaccessibleFolder,
      reason:
        message.toLowerCase().includes("uri")
          ? "invalid_uri"
          : "provider_error",
    };
  }
}

export async function revalidateSavedFolders(): Promise<
  SafFolderRevalidationSummary | "unsupported"
> {
  if (Platform.OS !== "android") {
    return "unsupported";
  }

  const folders = await getAllFolders();
  let accessible = 0;
  let inaccessible = 0;

  for (const folder of folders) {
    const result = await revalidateFolder(folder);

    if (result.status === "accessible") {
      accessible += 1;
    } else if (result.status === "inaccessible") {
      inaccessible += 1;
    }
  }

  return {
    checked: folders.length,
    accessible,
    inaccessible,
  };
}
