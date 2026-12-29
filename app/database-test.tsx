import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Platform,
} from "react-native";

import {
  saveDocument,
  getAllDocuments,
  searchDocuments,
  getDocumentsByType,
  toggleFavourite,
  getFavouriteDocuments,
  updateLastOpened,
  getRecentDocuments,
  deleteDocument,
  saveFolder,
  getAllFolders,
  deleteFolder,
} from "../src/database/documentService";
import { runDatabaseTransaction } from "../src/database/database";
import { webClearDatabase } from "../src/database/webDatabase";

import type { DocumentRecord, FolderRecord } from "../src/types/document";

export default function DatabaseTestScreen() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string[]>([]);

  async function runTest() {
    setLoading(true);
    setResult([]);

    const logs: string[] = [];

    function pass(message: string) {
      logs.push(`PASS: ${message}`);
    }

    function assert(condition: boolean, message: string) {
      if (!condition) throw new Error(message);
      pass(message);
    }

    try {
      const now = Date.now();

      if (Platform.OS === "web") {
        webClearDatabase();
      } else {
        await deleteFolder("deck-final-folder");
        for (const documentId of [
          "deck-final-pdf",
          "deck-final-txt",
          "deck-final-doc",
          "deck-rollback",
        ]) {
          await deleteDocument(documentId);
        }
      }

      const testDocuments: DocumentRecord[] = [
        {
          id: "deck-final-pdf",
          name: "Final Regression.pdf",
          uri: "deck-final://regression.pdf",
          fileType: "PDF",
          mimeType: "application/pdf",
          size: 102400,
          modifiedAt: now,
          dateAdded: now,
          lastOpenedAt: null,
          isFavourite: false,
          isAvailable: true,
          folderUri: null,
        },
        {
          id: "deck-final-txt",
          name: "Final Regression.txt",
          uri: "deck-final://regression.txt",
          fileType: "TXT",
          mimeType: "text/plain",
          size: 2048,
          modifiedAt: now,
          dateAdded: now,
          lastOpenedAt: null,
          isFavourite: false,
          isAvailable: true,
          folderUri: null,
        },
        {
          id: "deck-final-doc",
          name: "Final Notes.doc",
          uri: "deck-final://notes.doc",
          fileType: "DOC",
          mimeType: "application/msword",
          size: 4096,
          modifiedAt: now,
          dateAdded: now,
          lastOpenedAt: null,
          isFavourite: false,
          isAvailable: true,
          folderUri: null,
        },
      ];

      // 1. Insert documents
      for (const document of testDocuments) {
        await saveDocument(document);
      }

      pass("Document insertion.");

      const testFolder: FolderRecord = {
        id: "deck-final-folder",
        name: "Final Folder",
        uri: "deck-final://folder",
        dateAdded: now,
        isAvailable: true,
      };
      await saveFolder(testFolder);
      await saveFolder({ ...testFolder, name: "Final Folder Renamed" });

      let folders = await getAllFolders();
      assert(
        folders.some(
          (folder) =>
            folder.uri === testFolder.uri &&
            folder.name === "Final Folder Renamed",
        ),
        "Repeated folder UPSERT.",
      );

      await saveDocument({
        ...testDocuments[0],
        folderUri: testFolder.uri,
      });
      await toggleFavourite("deck-final-pdf");

      let documents = await getAllDocuments();
      const preservedBeforeRefresh = documents.find(
        (document) => document.id === "deck-final-pdf",
      );
      const favouriteBeforeRefresh = preservedBeforeRefresh?.isFavourite;
      const lastOpenedBeforeRefresh = preservedBeforeRefresh?.lastOpenedAt;

      await saveDocument({
        ...testDocuments[0],
        name: "Final Regression Refreshed.pdf",
        size: 102401,
        folderUri: null,
        isFavourite: false,
        lastOpenedAt: null,
      });

      documents = await getAllDocuments();
      const preservedAfterRefresh = documents.find(
        (document) => document.uri === testDocuments[0].uri,
      );

      assert(
        preservedAfterRefresh?.id === "deck-final-pdf",
        "Repeated document UPSERT preserves its original ID.",
      );
      assert(
        preservedAfterRefresh?.isFavourite === favouriteBeforeRefresh &&
          favouriteBeforeRefresh === true,
        "Repeated document UPSERT preserves favourites.",
      );
      assert(
        preservedAfterRefresh?.lastOpenedAt === lastOpenedBeforeRefresh &&
          lastOpenedBeforeRefresh === null,
        "Repeated document UPSERT leaves unchanged last-opened history.",
      );
      assert(
        preservedAfterRefresh?.folderUri === testFolder.uri,
        "Repeated document UPSERT preserves existing folder relationships.",
      );

      if (Platform.OS !== "web") {
        try {
          await runDatabaseTransaction(async (db) => {
            await db.runAsync(
              `INSERT INTO documents (
                id, name, uri, file_type, mime_type, size,
                modified_at, date_added, last_opened_at,
                is_favourite, is_available, folder_uri
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              "deck-rollback",
              "Rollback.txt",
              "deck-final://rollback.txt",
              "TXT",
              "text/plain",
              1,
              now,
              now,
              null,
              0,
              1,
              null,
            );
            throw new Error("Simulated transaction failure");
          });
        } catch {
          // The throw is expected; the transaction must roll back the insert.
        }

        const rolledBack = await getAllDocuments();
        assert(
          !rolledBack.some((document) => document.id === "deck-rollback"),
          "Native transaction rollback removes partial writes.",
        );
        pass("Native Android SQLite transaction checks run on this platform.");
      } else {
        pass("Browser in-memory adapter checks only; native SQLite not executed.");
      }

      await deleteFolder(testFolder.id);
      folders = await getAllFolders();
      documents = await getAllDocuments();
      assert(
        !folders.some((folder) => folder.id === testFolder.id),
        "Folder deletion removes only the folder record.",
      );
      assert(
        !documents
          .filter((document) => document.id === "deck-final-pdf")
          .some((document) => document.folderUri !== null),
        "Folder deletion clears associated document relationships.",
      );

      // 2. Retrieve documents
      documents = await getAllDocuments();

      assert(
        testDocuments.every((item) =>
          documents.some((document) => document.id === item.id),
        ),
        "Document retrieval.",
      );

      // 3. Search
      const searchResults = await searchDocuments("Final Regression");

      assert(
        searchResults.length >= 2 &&
          searchResults.some((item) => item.id === "deck-final-pdf") &&
          searchResults.some((item) => item.id === "deck-final-txt"),
        "Filename search.",
      );

      const caseResults = await searchDocuments("final regression");

      assert(
        caseResults.some((item) => item.id === "deck-final-pdf"),
        "Case-insensitive search.",
      );

      // 4. Filter
      const pdfResults = await getDocumentsByType("PDF");

      assert(
        pdfResults.some((item) => item.id === "deck-final-pdf") &&
          !pdfResults.some((item) => item.id === "deck-final-txt"),
        "PDF filtering.",
      );

      const txtResults = await getDocumentsByType("TXT");

      assert(
        txtResults.some((item) => item.id === "deck-final-txt") &&
          !txtResults.some((item) => item.id === "deck-final-pdf"),
        "TXT filtering.",
      );

      // 5. Favourites
      // Restore a known false baseline after the earlier UPSERT-preservation setup.
      await toggleFavourite("deck-final-pdf");

      let favourites = await getFavouriteDocuments();
      assert(
        !favourites.some((item) => item.id === "deck-final-pdf"),
        "Favourite baseline reset before Add to favourites.",
      );

      await toggleFavourite("deck-final-pdf");

      favourites = await getFavouriteDocuments();

      assert(
        favourites.some((item) => item.id === "deck-final-pdf"),
        "Add to favourites.",
      );

      await toggleFavourite("deck-final-pdf");

      favourites = await getFavouriteDocuments();

      assert(
        !favourites.some((item) => item.id === "deck-final-pdf"),
        "Remove from favourites.",
      );

      await toggleFavourite("deck-final-txt");

      favourites = await getFavouriteDocuments();

      assert(
        favourites.some((item) => item.id === "deck-final-txt"),
        "Favourite retrieval.",
      );

      // 6. Recent documents
      const initialRecent = await getRecentDocuments(20);

      assert(
        !initialRecent.some((item) => item.id === "deck-final-pdf"),
        "Unopened documents excluded from Recent.",
      );

      await updateLastOpened("deck-final-pdf");

      documents = await getAllDocuments();

      const openedPdfBeforeRefresh =
        documents.find((item) => item.id === "deck-final-pdf");
      const preservedOpenedTimestamp =
        openedPdfBeforeRefresh?.lastOpenedAt;

      await saveDocument({
        ...testDocuments[0],
        lastOpenedAt: null,
      });

      documents = await getAllDocuments();
      const openedPdf = documents.find(
        (item) => item.id === "deck-final-pdf",
      );

      assert(
        openedPdf?.lastOpenedAt !== null &&
          openedPdf?.lastOpenedAt !== undefined &&
          openedPdf?.lastOpenedAt === preservedOpenedTimestamp,
        "Repeated UPSERT preserves last-opened timestamp.",
      );

      let recent = await getRecentDocuments(20);

      assert(
        recent.some((item) => item.id === "deck-final-pdf"),
        "Opened document appears in Recent.",
      );

      await new Promise((resolve) => setTimeout(resolve, 20));

      await updateLastOpened("deck-final-txt");

      recent = await getRecentDocuments(20);

      assert(
        recent[0]?.id === "deck-final-txt",
        "Recent documents sorted correctly.",
      );

      const limitedRecent = await getRecentDocuments(1);

      assert(limitedRecent.length <= 1, "Recent document limit.");

      // 7. Delete document
      await deleteDocument("deck-final-pdf");

      documents = await getAllDocuments();

      assert(
        !documents.some((item) => item.id === "deck-final-pdf"),
        "Document deletion.",
      );

      assert(
        !documents.some((item) => item.id === "deck-final-pdf") &&
          documents.some((item) => item.id === "deck-final-txt") &&
          documents.some((item) => item.id === "deck-final-doc"),
        "Unrelated documents preserved.",
      );

      const deletedSearch = await searchDocuments("Final Regression.pdf");

      assert(
        !deletedSearch.some((item) => item.id === "deck-final-pdf"),
        "Deleted document removed from search.",
      );

      const deletedRecent = await getRecentDocuments(20);

      assert(
        !deletedRecent.some((item) => item.id === "deck-final-pdf"),
        "Deleted document removed from Recent.",
      );

      const deletedFavourites = await getFavouriteDocuments();

      assert(
        !deletedFavourites.some((item) => item.id === "deck-final-pdf"),
        "Deleted document removed from Favourites.",
      );

      await deleteDocument("deck-final-nonexistent");

      pass("Nonexistent document deletion handled.");

      logs.push("SUCCESS: Milestone 6.4.8 passed.");
    } catch (error) {
      logs.push(
        `FAILED: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    } finally {
      setResult(logs);
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#FFFFFF" }}
      contentContainerStyle={{ padding: 24, gap: 20 }}
    >
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 22, fontWeight: "500", color: "#202020" }}>
          Database Test
        </Text>

        <Text style={{ fontSize: 14, color: "#777777" }}>
          Milestone 6.4.8 — Final database regression
        </Text>
      </View>

      <Pressable
        onPress={runTest}
        disabled={loading}
        style={{
          backgroundColor: "#202020",
          padding: 15,
          borderRadius: 8,
          alignItems: "center",
        }}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={{ color: "#FFFFFF", fontWeight: "500" }}>
            Run Final Regression
          </Text>
        )}
      </Pressable>

      {result.length > 0 && (
        <View
          style={{
            borderWidth: 1,
            borderColor: "#EAEAEA",
            borderRadius: 8,
            padding: 16,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "500" }}>Test Results</Text>

          {result.map((item, index) => (
            <Text
              key={index}
              style={{
                fontSize: 14,
                color: item.startsWith("FAILED") ? "#D94343" : "#399653",
              }}
            >
              {item}
            </Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
