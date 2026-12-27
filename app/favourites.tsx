
import { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from "react-native";

import SearchBar from "../src/components/ui/SearchBar";
import { DocumentRow } from "../src/components/files/DocumentRow";
import { colors, fonts } from "../src/theme";

type FileType = keyof typeof colors.fileTypes;

type FavouriteDocument = {
  id: string;
  name: string;
  fileType: FileType;
  modifiedAt: string;
  size: string;
};

const favouriteDocuments: FavouriteDocument[] = [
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
    name: "Web Development Notes.docx",
    fileType: "DOC",
    modifiedAt: "12 Dec",
    size: "560 KB",
  },
];

export default function FavouritesScreen() {
  const [search, setSearch] = useState("");

  const filteredDocuments = useMemo(() => {
    return favouriteDocuments.filter((document) =>
      document.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
        <Text style={styles.title}>Favourites</Text>
        <Text style={styles.subtitle}>
          Keep your important documents close.
        </Text>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search favourites..."
      />

      <View style={styles.summary}>
        <Text style={styles.sectionTitle}>
          Saved documents
        </Text>
        <Text style={styles.count}>
          {filteredDocuments.length} files
        </Text>
      </View>

      <FlatList
        data={filteredDocuments}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <DocumentRow
            name={item.name}
            fileType={item.fileType}
            modifiedAt={item.modifiedAt}
            size={item.size}
            onPress={() =>
              console.log("Selected:", item.name)
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              No favourites found
            </Text>
            <Text style={styles.emptySubtitle}>
              Documents you save as favourites will appear here.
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
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 26,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.foreground,
  },
  count: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },
  list: {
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
    textAlign: "center",
    maxWidth: 260,
  },
});
