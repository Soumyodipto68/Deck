import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import Button from "../src/components/ui/Button";
import { getAllFolders } from "../src/database/documentService";
import {
  scanSavedFolders,
  type DocumentScanSummary,
} from "../src/services/documentScanner";
import type { DocumentRecord } from "../src/types/document";
import { colors, fonts } from "../src/theme";

type ScanState =
  | { status: "loading" }
  | { status: "unsupported" }
  | { status: "error"; message: string }
  | { status: "ready"; summary: DocumentScanSummary };

export default function ScannerTestScreen() {
  const router = useRouter();
  const [scanState, setScanState] = useState<ScanState>({
    status: "loading",
  });

  const runScan = useCallback(async () => {
    if (Platform.OS !== "android") {
      setScanState({ status: "unsupported" });
      return;
    }

    setScanState({ status: "loading" });

    try {
      const folders = await getAllFolders();
      const summary = await scanSavedFolders(folders);
      setScanState({ status: "ready", summary });
    } catch (error) {
      setScanState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "An unknown scanner error occurred.",
      });
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void runScan();
    }, 0);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [runScan]);

  const summary =
    scanState.status === "ready" ? scanState.summary : null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.eyebrow}>TEMPORARY TEST</Text>
        <Text style={styles.title}>Document Scanner</Text>
        <Text style={styles.subtitle}>
          Milestone 7.4 — inspect results without saving to SQLite.
        </Text>
      </View>

      {scanState.status === "loading" && (
        <View style={styles.centerState}>
          <ActivityIndicator size="small" color={colors.foreground} />
          <Text style={styles.stateText}>Scanning saved folders...</Text>
        </View>
      )}

      {scanState.status === "unsupported" && (
        <View style={styles.stateCard}>
          <Text style={styles.stateTitle}>Android only</Text>
          <Text style={styles.stateText}>
            Native SAF scanning requires an Android device or emulator.
          </Text>
        </View>
      )}

      {scanState.status === "error" && (
        <View style={[styles.stateCard, styles.errorCard]}>
          <Text style={styles.errorTitle}>Scan failed</Text>
          <Text style={styles.stateText}>{scanState.message}</Text>
        </View>
      )}

      {summary && (
        <>
          <View style={styles.summaryGrid}>
            <SummaryCard
              label="Directories"
              value={summary.scannedDirectoryCount}
            />
            <SummaryCard
              label="Files scanned"
              value={summary.scannedFileCount}
            />
            <SummaryCard
              label="Documents"
              value={summary.documents.length}
            />
            <SummaryCard
              label="Skipped"
              value={summary.skippedFileCount}
            />
            <SummaryCard
              label="Inaccessible"
              value={summary.inaccessibleDirectoryCount}
            />
            <SummaryCard
              label="Duplicates"
              value={summary.duplicateCount}
            />
          </View>

          <View style={styles.limitRow}>
            <Text style={styles.limitLabel}>Scan limit reached</Text>
            <Text style={styles.limitValue}>
              {summary.scanLimitReached ? "Yes" : "No"}
            </Text>
          </View>

          <View style={styles.actions}>
            <Button
              title="Scan Again"
              onPress={() => void runScan()}
              variant="secondary"
              fullWidth
            />
          </View>

          {summary.documents.length === 0 ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>No documents found</Text>
              <Text style={styles.stateText}>
                No supported files were discovered in the saved folders.
              </Text>
            </View>
          ) : (
            <View style={styles.documentSection}>
              <Text style={styles.sectionTitle}>
                Discovered documents
              </Text>
              {summary.documents.map((document) => (
                <DocumentCard
                  key={document.uri}
                  document={document}
                />
              ))}
            </View>
          )}
        </>
      )}

      {(scanState.status === "unsupported" ||
        scanState.status === "error") && (
        <View style={styles.actions}>
          <Button
            title="Scan Again"
            onPress={() => void runScan()}
            variant="secondary"
            fullWidth
          />
        </View>
      )}
    </ScrollView>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function DocumentCard({
  document,
}: {
  document: DocumentRecord;
}) {
  return (
    <View style={styles.documentCard}>
      <View style={styles.documentHeader}>
        <Text numberOfLines={1} style={styles.documentName}>
          {document.name}
        </Text>
        <Text style={styles.fileType}>{document.fileType}</Text>
      </View>
      <Text numberOfLines={2} selectable style={styles.documentUri}>
        {document.uri}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 110,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 18,
  },
  backText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.secondary,
  },
  header: {
    marginBottom: 22,
  },
  eyebrow: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.secondary,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 26,
    color: colors.foreground,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.secondary,
    marginTop: 6,
  },
  centerState: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 48,
  },
  stateCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  errorCard: {
    borderColor: "#E6C8C8",
    backgroundColor: "#FFF7F7",
  },
  stateTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.foreground,
  },
  errorTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: "#D94343",
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.secondary,
    marginTop: 6,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  summaryCard: {
    width: "31%",
    minWidth: 100,
    flexGrow: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  summaryValue: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.foreground,
  },
  summaryLabel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.secondary,
    marginTop: 4,
  },
  limitRow: {
    marginTop: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  limitLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },
  limitValue: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.foreground,
  },
  actions: {
    marginTop: 16,
  },
  documentSection: {
    marginTop: 22,
  },
  sectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.foreground,
    marginBottom: 10,
  },
  documentCard: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 14,
  },
  documentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  documentName: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.foreground,
  },
  fileType: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.secondary,
  },
  documentUri: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 15,
    color: colors.muted,
    marginTop: 7,
  },
});
