import { Platform } from "react-native";
import { Directory, File } from "expo-file-system";

import type {
  DocumentFileType,
  DocumentRecord,
  FolderRecord,
} from "../types/document";

export const MAX_SCAN_DEPTH = 32;
export const MAX_DIRECTORY_COUNT = 5000;
export const MAX_FILE_COUNT = 20000;
export const MAX_ITEMS_PER_DIRECTORY = 5000;

export type DocumentScanSummary = {
  documents: DocumentRecord[];
  scannedDirectoryCount: number;
  scannedFileCount: number;
  skippedFileCount: number;
  inaccessibleDirectoryCount: number;
  duplicateCount: number;
  scanLimitReached: boolean;
  unsupported: boolean;
};

export type DocumentScannerOptions = {
  maxDepth?: number;
  maxDirectoryCount?: number;
  maxFileCount?: number;
  maxItemsPerDirectory?: number;
};

type ScanItem =
  | {
      directory: Directory;
      rootFolderUri: string;
      depth: number;
    };

const EXTENSION_TYPES: Readonly<Record<string, DocumentFileType>> = {
  pdf: "PDF",
  doc: "DOC",
  docx: "DOC",
  xls: "XLS",
  xlsx: "XLS",
  ppt: "PPT",
  pptx: "PPT",
  png: "IMG",
  jpg: "IMG",
  jpeg: "IMG",
  gif: "IMG",
  webp: "IMG",
  bmp: "IMG",
  heic: "IMG",
  heif: "IMG",
  txt: "TXT",
  text: "TXT",
  log: "TXT",
  md: "TXT",
  csv: "TXT",
};

const MIME_TYPES: Readonly<Record<DocumentFileType, readonly string[]>> = {
  PDF: ["application/pdf"],
  DOC: [
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  XLS: [
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  PPT: [
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  IMG: ["image/"],
  TXT: ["text/plain", "text/markdown", "text/csv", "application/log"],
};

const EXTENSION_MIME_TYPES: Readonly<Record<string, string>> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
  heic: "image/heic",
  heif: "image/heif",
  txt: "text/plain",
  text: "text/plain",
  log: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
};

function getExtension(name: string): string {
  const normalizedName = name.trim().toLowerCase();
  const finalDot = normalizedName.lastIndexOf(".");

  if (finalDot < 0 || finalDot === normalizedName.length - 1) {
    return "";
  }

  return normalizedName.slice(finalDot + 1);
}

function normalizeScanLimit(
  value: number | undefined,
  defaultValue: number,
  hardMaximum: number,
): number {
  if (
    value === undefined ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    return defaultValue;
  }

  return Math.min(Math.floor(value), hardMaximum);
}

function normalizeMimeType(mimeType: string): string {
  return mimeType.trim().toLowerCase().split(";")[0]?.trim() ?? "";
}

function getMimeFallbackType(mimeType: string): DocumentFileType | null {
  const normalizedMime = normalizeMimeType(mimeType);

  if (!normalizedMime) {
    return null;
  }

  for (const fileType of Object.keys(MIME_TYPES) as DocumentFileType[]) {
    if (
      MIME_TYPES[fileType].some(
        (candidate) =>
          normalizedMime === candidate ||
          candidate.endsWith("/") && normalizedMime.startsWith(candidate),
      )
    ) {
      return fileType;
    }
  }

  return null;
}

function classifyFile(
  name: string,
  mimeType: string,
): DocumentFileType | null {
  const extension = getExtension(name);

  if (extension && EXTENSION_TYPES[extension]) {
    return EXTENSION_TYPES[extension];
  }

  return getMimeFallbackType(mimeType);
}

function getInferredMimeType(
  name: string,
  fileMimeType: string,
): string {
  const normalizedMime = normalizeMimeType(fileMimeType);
  if (normalizedMime) {
    return normalizedMime;
  }

  const extension = getExtension(name);
  return extension ? EXTENSION_MIME_TYPES[extension] ?? "application/octet-stream" : "application/octet-stream";
}

function getFiniteNonNegativeNumber(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }

  return value;
}

function getModifiedAt(file: File): number | null {
  try {
    const lastModified = getFiniteNonNegativeNumber(file.lastModified);
    if (lastModified !== null && lastModified > 0) {
      return lastModified;
    }
  } catch {
    // Provider metadata is optional.
  }

  try {
    const modificationTime = getFiniteNonNegativeNumber(
      file.modificationTime,
    );
    if (modificationTime !== null && modificationTime > 0) {
      return modificationTime;
    }
  } catch {
    // Provider metadata is optional.
  }

  try {
    const info = file.info();
    const modificationTime = getFiniteNonNegativeNumber(
      info.modificationTime,
    );
    return modificationTime !== null && modificationTime > 0
      ? modificationTime
      : null;
  } catch {
    return null;
  }
}

function getFileSize(file: File): number {
  try {
    const size = getFiniteNonNegativeNumber(file.size);
    if (size !== null) {
      return size;
    }
  } catch {
    // Provider metadata is optional.
  }

  try {
    const info = file.info();
    const size = getFiniteNonNegativeNumber(info.size);
    return size ?? 0;
  } catch {
    return 0;
  }
}

function getSafeString(getter: () => string): string {
  try {
    return getter().trim();
  } catch {
    return "";
  }
}

export async function scanSavedFolders(
  folders: FolderRecord[],
  options: DocumentScannerOptions = {},
): Promise<DocumentScanSummary> {
  if (Platform.OS !== "android") {
    return {
      documents: [],
      scannedDirectoryCount: 0,
      scannedFileCount: 0,
      skippedFileCount: 0,
      inaccessibleDirectoryCount: 0,
      duplicateCount: 0,
      scanLimitReached: false,
      unsupported: true,
    };
  }

  const safeMaxDepth = normalizeScanLimit(
    options.maxDepth,
    MAX_SCAN_DEPTH,
    MAX_SCAN_DEPTH,
  );
  const safeMaxDirectoryCount = normalizeScanLimit(
    options.maxDirectoryCount,
    MAX_DIRECTORY_COUNT,
    MAX_DIRECTORY_COUNT,
  );
  const safeMaxFileCount = normalizeScanLimit(
    options.maxFileCount,
    MAX_FILE_COUNT,
    MAX_FILE_COUNT,
  );
  const safeMaxItemsPerDirectory = normalizeScanLimit(
    options.maxItemsPerDirectory,
    MAX_ITEMS_PER_DIRECTORY,
    MAX_ITEMS_PER_DIRECTORY,
  );

  const documents: DocumentRecord[] = [];
  const seenDocumentUris = new Set<string>();
  const seenDirectoryUris = new Set<string>();
  const directoryStack: ScanItem[] = [];

  let scannedDirectoryCount = 0;
  // Number of new supported documents discovered and added to documents.
  let scannedFileCount = 0;
  let skippedFileCount = 0;
  let inaccessibleDirectoryCount = 0;
  let duplicateCount = 0;
  let scanLimitReached = false;

  for (let index = folders.length - 1; index >= 0; index -= 1) {
    const folder = folders[index];
    if (!folder) {
      continue;
    }

    if (!folder.isAvailable) {
      continue;
    }

    const uri = folder.uri;
    if (uri.trim().length === 0) {
      inaccessibleDirectoryCount += 1;
      continue;
    }

    try {
      directoryStack.push({
        directory: new Directory(uri),
        rootFolderUri: uri,
        depth: 0,
      });
    } catch {
      inaccessibleDirectoryCount += 1;
    }
  }

  while (directoryStack.length > 0) {
    const current = directoryStack.pop();
    if (!current) {
      break;
    }

    if (current.depth > safeMaxDepth) {
      scanLimitReached = true;
      continue;
    }

    if (scannedDirectoryCount >= safeMaxDirectoryCount) {
      scanLimitReached = true;
      break;
    }

    let directoryUri = "";

    try {
      directoryUri = current.directory.uri;
    } catch {
      inaccessibleDirectoryCount += 1;
      continue;
    }

    if (directoryUri.trim().length === 0) {
      inaccessibleDirectoryCount += 1;
      continue;
    }

    if (seenDirectoryUris.has(directoryUri)) {
      continue;
    }

    seenDirectoryUris.add(directoryUri);
    scannedDirectoryCount += 1;

    let exists = false;
    try {
      exists = current.directory.exists;
    } catch {
      inaccessibleDirectoryCount += 1;
      continue;
    }

    if (!exists) {
      inaccessibleDirectoryCount += 1;
      continue;
    }

    let children: (Directory | File)[];

    try {
      children = current.directory.list();
    } catch {
      inaccessibleDirectoryCount += 1;
      continue;
    }

    const childLimit = Math.min(
      children.length,
      safeMaxItemsPerDirectory,
    );

    if (children.length > safeMaxItemsPerDirectory) {
      scanLimitReached = true;
      for (
        let overflowIndex = childLimit;
        overflowIndex < children.length;
        overflowIndex += 1
      ) {
        if (children[overflowIndex] instanceof File) {
          skippedFileCount += 1;
        }
      }
    }

    for (let index = 0; index < childLimit; index += 1) {
      const child = children[index];
      if (!child) {
        continue;
      }

      if (child instanceof Directory) {
        if (current.depth + 1 > safeMaxDepth) {
          scanLimitReached = true;
          continue;
        }

        directoryStack.push({
          directory: child,
          rootFolderUri: current.rootFolderUri,
          depth: current.depth + 1,
        });
        continue;
      }

      if (!(child instanceof File)) {
        continue;
      }

      let uri = "";
      try {
        uri = child.uri;
      } catch {
        skippedFileCount += 1;
        continue;
      }

      if (uri.trim().length === 0) {
        skippedFileCount += 1;
        continue;
      }

      try {
        if (!child.exists) {
          skippedFileCount += 1;
          continue;
        }
      } catch {
        skippedFileCount += 1;
        continue;
      }

      const name = getSafeString(() => child.name);
      let mimeType = getSafeString(() => child.type);

      const fileType = classifyFile(name, mimeType);
      if (!fileType) {
        skippedFileCount += 1;
        continue;
      }

      if (seenDocumentUris.has(uri)) {
        duplicateCount += 1;
        continue;
      }

      if (scannedFileCount >= safeMaxFileCount) {
        scanLimitReached = true;
        skippedFileCount += 1;
        continue;
      }

      seenDocumentUris.add(uri);

      if (!mimeType) {
        mimeType = EXTENSION_MIME_TYPES[getExtension(name)] ?? "";
      }

      documents.push({
        id: uri,
        name,
        uri,
        fileType,
        mimeType: getInferredMimeType(name, mimeType),
        size: getFileSize(child),
        modifiedAt: getModifiedAt(child),
        dateAdded: Date.now(),
        lastOpenedAt: null,
        isFavourite: false,
        isAvailable: true,
        folderUri: current.rootFolderUri,
      });
      scannedFileCount += 1;
    }

  }

  return {
    documents,
    scannedDirectoryCount,
    scannedFileCount,
    skippedFileCount,
    inaccessibleDirectoryCount,
    duplicateCount,
    scanLimitReached,
    unsupported: false,
  };
}
