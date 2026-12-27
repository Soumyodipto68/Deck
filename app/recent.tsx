import { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from "react-native";

import  SearchBar  from "../src/components/ui/SearchBar";
import { DocumentRow } from "../src/components/files/DocumentRow";
import { colors, fonts } from "../src/theme";

type FileType = keyof typeof colors.fileTypes;

type RecentDocument = {
  id: string;
  name: string;
  fileType: FileType;
  modifiedAt: string;
  size: string;
  group: "Today" | "Yesterday" | "Earlier";
};

const recentDocuments: RecentDocument[] = [
  {
    id: "1",
    name: "Project Report.pdf",
    fileType: "PDF",
    modifiedAt: "Opened at 7:30 PM",
    size: "2.4 MB",
    group: "Today",
  },
  {
    id: "2",
    name: "Database Notes.docx",
    fileType: "DOC",
    modifiedAt: "Opened at 4:15 PM",
    size: "840 KB",
    group: "Today",
  },
  {
    id: "3",
    name: "Semester Results.xlsx",
    fileType: "XLS",
    modifiedAt: "Opened yesterday",
    size: "1.2 MB",
    group: "Yesterday",
  },
  {
    id: "4",
    name: "Presentation.pptx",
    fileType: "PPT",
    modifiedAt: "Opened yesterday",
    size: "4.8 MB",
    group: "Yesterday",
  },
  {
    id: "5",
    name: "Campus Photo.png",
    fileType: "IMG",
    modifiedAt: "Opened 18 Dec",
    size: "3.1 MB",
    group: "Earlier",
  },
  {
    id: "6",
    name: "Reading Notes.txt",
    fileType: "TXT",
    modifiedAt: "Opened 17 Dec",
    size: "12 KB",
    group: "Earlier",
  },
];

const groups: RecentDocument["group"][] = [
  "Today",
  "Yesterday",
  "Earlier",
];

export default function RecentScreen() {
  const [search, setSearch] = useState("");

  const filteredDocuments = useMemo(() => {
    return recentDocuments.filter((document) =>
      document.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR ACTIVITY</Text>
        <Text style={styles.title}>Recent</Text>
        <Text style={styles.subtitle}>
          Pick up where you left off.
        </Text>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search recent documents..."
      />

      <View style={styles.summary}>
        <Text style={styles.sectionTitle}>
          Recently opened
        </Text>
        <Text style={styles.count}>
          {filteredDocuments.length} files
        </Text>
      </View>

      <FlatList
        data={groups}
        keyExtractor={(item) => item}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item: group }) => {
          const groupDocuments = filteredDocuments.filter(
            (document) => document.group === group
          );

          if (groupDocuments.length === 0) return null;

          return (
            <View style={styles.group}>
              <Text style={styles.groupTitle}>{group}</Text>

              {groupDocuments.map((document) => (
                <DocumentRow
                  key={document.id}
                  name={document.name}
                  fileType={document.fileType}
                  modifiedAt={document.modifiedAt}
                  size={document.size}
                  onPress={() =>
                    console.log("Selected:", document.name)
                  }
                />
              ))}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              No recent documents
            </Text>
            <Text style={styles.emptySubtitle}>
              Documents you open will appear here.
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
  group: {
    marginBottom: 24,
  },
  groupTitle: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.secondary,
    marginBottom: 10,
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
  },
});
