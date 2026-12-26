import { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

import { colors, fonts } from "../src/theme";
import SearchBar from "../src/components/ui/SearchBar";
import Button from "../src/components/ui/Button";
import CategoryCard from "../src/components/dashboard/CategoryCard";
import DocumentRow from "../src/components/files/DocumentRow";
import { FileType } from "../src/components/files/FileTypeIcon";

interface Document {
  id: string;
  name: string;
  fileType: FileType;
  modifiedAt: string;
  size: string;
}

const categories: {
  fileType: FileType;
  label: string;
  count: number;
}[] = [
  { fileType: "PDF", label: "PDF files", count: 12 },
  { fileType: "DOC", label: "Word", count: 8 },
  { fileType: "XLS", label: "Excel", count: 5 },
  { fileType: "PPT", label: "PowerPoint", count: 3 },
  { fileType: "IMG", label: "Images", count: 9 },
];

const documents: Document[] = [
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
];

const filters = ["All", "PDF", "DOC", "XLS", "PPT", "IMG", "TXT"];

export default function HomeScreen() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const { width } = useWindowDimensions();
  const isDesktop = width >= 850;

  const filteredDocuments = useMemo(() => {
    return documents.filter((document) => {
      const matchesSearch = document.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        document.fileType === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  return (
    <View style={styles.screen}>
      {isDesktop && (
        <View style={styles.sidebar}>
          <Text style={styles.logo}>Deck.</Text>

          <Text style={styles.sidebarLabel}>WORKSPACE</Text>

          <SidebarItem label="Home" active />
          <SidebarItem label="All Documents" />
          <SidebarItem label="Recent" />
          <SidebarItem label="Favourites" />

          <Text style={styles.sidebarLabel}>CATEGORIES</Text>

          {categories.map((category) => (
            <SidebarItem
              key={category.fileType}
              label={category.label}
            />
          ))}

          <View style={styles.sidebarBottom}>
            <SidebarItem label="Settings" />
          </View>
        </View>
      )}

      <ScrollView
        style={styles.main}
        contentContainerStyle={[
          styles.content,
          isDesktop && styles.desktopContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Text style={styles.breadcrumb}>
            Workspace / Home
          </Text>

          <View style={styles.localBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.localText}>Local library</Text>
          </View>
        </View>

        <View style={styles.headingSection}>
          <Text style={styles.heading}>Good to see you.</Text>
          <Text style={styles.subtitle}>
            Your documents, all in one place.
          </Text>
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search documents..."
        />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Browse by category
            </Text>
            <Text style={styles.mutedText}>
              View all
            </Text>
          </View>

          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <View
                key={category.fileType}
                style={styles.categoryItem}
              >
                <CategoryCard
                  {...category}
                  onPress={() => {
                    setActiveFilter(category.fileType);
                  }}
                />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Recent documents
            </Text>

            <Text style={styles.mutedText}>
              View all
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}
          >
            {filters.map((filter) => {
              const active = activeFilter === filter;

              return (
                <Pressable
                  key={filter}
                  onPress={() => setActiveFilter(filter)}
                  style={[
                    styles.filterChip,
                    active && styles.activeFilter,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.activeFilterText,
                    ]}
                  >
                    {filter}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.documentList}>
            {filteredDocuments.length > 0 ? (
              filteredDocuments.map((document) => (
                <DocumentRow
                  key={document.id}
                  {...document}
                  onPress={() => {
                    console.log("Selected:", document.name);
                  }}
                />
              ))
            ) : (
              <Text style={styles.emptyText}>
                No documents found.
              </Text>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Deck · Your documents, your space.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function SidebarItem({
  label,
  active = false,
}: {
  label: string;
  active?: boolean;
}) {
  return (
    <Pressable
      style={[
        styles.sidebarItem,
        active && styles.sidebarItemActive,
      ]}
    >
      <Text
        style={[
          styles.sidebarItemText,
          active && styles.sidebarItemTextActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: colors.background,
  },

  sidebar: {
    width: 230,
    paddingHorizontal: 20,
    paddingTop: 32,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    backgroundColor: colors.surface,
  },

  logo: {
    fontFamily: fonts.medium,
    fontSize: 25,
    color: colors.foreground,
    marginBottom: 38,
  },

  sidebarLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.muted,
    marginTop: 22,
    marginBottom: 10,
  },

  sidebarItem: {
    paddingVertical: 10,
    paddingHorizontal: 11,
    borderRadius: 7,
  },

  sidebarItemActive: {
    backgroundColor: "#F3F3F3",
  },

  sidebarItemText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.secondary,
  },

  sidebarItemTextActive: {
    fontFamily: fonts.medium,
    color: colors.foreground,
  },

  sidebarBottom: {
    marginTop: "auto",
    paddingBottom: 25,
  },

  main: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 30,
    maxWidth: 1100,
    width: "100%",
    alignSelf: "center",
  },

  desktopContent: {
    paddingHorizontal: 42,
    paddingTop: 32,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  breadcrumb: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },

  localBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#399653",
  },

  localText: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.secondary,
  },

  headingSection: {
    marginTop: 38,
    marginBottom: 25,
    gap: 7,
  },

  heading: {
    fontFamily: fonts.medium,
    fontSize: 28,
    color: colors.foreground,
  },

  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.secondary,
  },

  section: {
    marginTop: 34,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },

  sectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.foreground,
  },

  mutedText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  categoryItem: {
    width: "31%",
    minWidth: 130,
    flexGrow: 1,
  },

  filterList: {
    gap: 8,
    paddingBottom: 16,
  },

  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },

  activeFilter: {
    backgroundColor: colors.foreground,
    borderColor: colors.foreground,
  },

  filterText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },

  activeFilterText: {
    color: "#FFFFFF",
    fontFamily: fonts.medium,
  },

  documentList: {
    gap: 2,
  },

  emptyText: {
    paddingVertical: 30,
    textAlign: "center",
    fontFamily: fonts.regular,
    color: colors.secondary,
    fontSize: 13,
  },

  footer: {
    marginTop: 45,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  footerText: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
    textAlign: "center",
  },
});
