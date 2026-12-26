import { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";

import SearchBar from "../../src/components/ui/SearchBar";
import { DocumentRow } from "../../src/components/files/DocumentRow";
import { colors, fonts } from "../../src/theme";

type FileType = keyof typeof colors.fileTypes;
type FilterType = "ALL" | FileType;

const documents: {
  id: string;
  name: string;
  fileType: FileType;
  modifiedAt: string;
  size: string;
}[] = [
  {
    id: "1",
    name: "Project Report.pdf",
    fileType: "PDF",
    modifiedAt: "Today",
    size: "2.4 MB",
  },
  {
    id: "2",
    name: "Database Notes.docx",
    fileType: "DOC",
    modifiedAt: "Yesterday",
    size: "840 KB",
  },
  {
    id: "3",
    name: "Semester Results.xlsx",
    fileType: "XLS",
    modifiedAt: "22 Dec",
    size: "1.2 MB",
  },
  {
    id: "4",
    name: "Presentation.pptx",
    fileType: "PPT",
    modifiedAt: "20 Dec",
    size: "4.8 MB",
  },
  {
    id: "5",
    name: "Campus Photo.png",
    fileType: "IMG",
    modifiedAt: "18 Dec",
    size: "3.1 MB",
  },
  {
    id: "6",
    name: "Reading Notes.txt",
    fileType: "TXT",
    modifiedAt: "17 Dec",
    size: "12 KB",
  },
  {
    id: "7",
    name: "Research Paper.pdf",
    fileType: "PDF",
    modifiedAt: "15 Dec",
    size: "1.8 MB",
  },
  {
    id: "8",
    name: "Web Development Notes.docx",
    fileType: "DOC",
    modifiedAt: "12 Dec",
    size: "560 KB",
  },
  {
    id: "9",
    name: "Monthly Expenses.xlsx",
    fileType: "XLS",
    modifiedAt: "10 Dec",
    size: "920 KB",
  },
];

const filters: FilterType[] = [
  "ALL",
  "PDF",
  "DOC",
  "XLS",
  "PPT",
  "IMG",
  "TXT",
];

export default function DocumentsScreen() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<FilterType>("ALL");

  const filteredDocuments = useMemo(() => {
    return documents.filter((document) => {
      const matchesSearch = document.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "ALL" ||
        document.fileType === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR LIBRARY</Text>
        <Text style={styles.title}>All Documents</Text>
        <Text style={styles.subtitle}>
          Browse and manage your documents.
        </Text>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search documents..."
      />

      <View style={styles.filterSection}>
        <Text style={styles.sectionTitle}>File type</Text>

        <FlatList
          horizontal
          data={filters}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => {
            const selected = activeFilter === item;

            return (
              <Pressable
                onPress={() => setActiveFilter(item)}
                style={[
                  styles.filterChip,
                  selected && styles.activeFilterChip,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.activeFilterText,
                  ]}
                >
                  {item === "ALL" ? "All files" : item}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>
          Documents
        </Text>
        <Text style={styles.count}>
          {filteredDocuments.length} files
        </Text>
      </View>

      <FlatList
        data={filteredDocuments}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.documentList}
        renderItem={({ item }) => (
          <DocumentRow
            name={item.name}
            fileType={item.fileType}
            modifiedAt={item.modifiedAt}
            size={item.size}
            onPress={() => console.log("Selected:", item.name)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              No documents found
            </Text>
            <Text style={styles.emptySubtitle}>
              Try another search or file type.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 24,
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
    color: colors.secondary,
    marginTop: 6,
  },
  filterSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.foreground,
  },
  filterList: {
    gap: 8,
    paddingVertical: 14,
  },
  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  activeFilterChip: {
    backgroundColor: colors.foreground,
    borderColor: colors.foreground,
  },
  filterText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.secondary,
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 10,
  },
  count: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },
  documentList: {
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
  },
  emptyTitle: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.foreground,
  },
  emptySubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.secondary,
    marginTop: 6,
  },
});
