export type DocumentFileType = "PDF" | "DOC" | "XLS" | "PPT" | "IMG" | "TXT";

export interface DocumentRecord {
  id: string;

  name: string;
  uri: string;

  fileType: DocumentFileType;
  mimeType: string;

  size: number;

  modifiedAt: number | null;
  dateAdded: number;
  lastOpenedAt: number | null;

  isFavourite: boolean;
  isAvailable: boolean;

  folderUri: string | null;
}

export interface FolderRecord {
  id: string;
  name: string;
  uri: string;

  dateAdded: number;
  isAvailable: boolean;
}
