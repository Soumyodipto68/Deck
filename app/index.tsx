import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

const categories = [
  {
    name: "PDF",
    label: "PDF files",
    count: 12,
    color: "#D94343",
    bg: "#FCE8E8",
  },
  { name: "DOC", label: "Word", count: 8, color: "#3973D6", bg: "#E8EFFD" },
  { name: "XLS", label: "Excel", count: 5, color: "#399653", bg: "#E7F4E9" },
  {
    name: "PPT",
    label: "PowerPoint",
    count: 3,
    color: "#D98537",
    bg: "#FFF0E3",
  },
  { name: "IMG", label: "Images", count: 9, color: "#8962C5", bg: "#F0EAFB" },
];

const files = [
  { name: "Project Report.pdf", type: "PDF", date: "Today", size: "2.4 MB" },
  {
    name: "Database Notes.docx",
    type: "DOC",
    date: "Yesterday",
    size: "840 KB",
  },
  {
    name: "Semester Results.xlsx",
    type: "XLS",
    date: "22 Dec",
    size: "1.2 MB",
  },
  { name: "Presentation.pptx", type: "PPT", date: "20 Dec", size: "4.8 MB" },
  { name: "Campus Photo.png", type: "IMG", date: "18 Dec", size: "3.1 MB" },
  { name: "Reading Notes.txt", type: "TXT", date: "17 Dec", size: "12 KB" },
];

const typeColors: Record<string, { color: string; bg: string }> = {
  PDF: { color: "#D94343", bg: "#FCE8E8" },
  DOC: { color: "#3973D6", bg: "#E8EFFD" },
  XLS: { color: "#399653", bg: "#E7F4E9" },
  PPT: { color: "#D98537", bg: "#FFF0E3" },
  IMG: { color: "#8962C5", bg: "#F0EAFB" },
  TXT: { color: "#777777", bg: "#EEEEEE" },
};

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const desktop = width >= 850;

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredFiles = files.filter((file) => {
    const matchesSearch = file.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "All" || file.type === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <View style={styles.app}>
      {desktop && (
        <View style={styles.sidebar}>
          <View style={styles.brand}>
            <View style={styles.logoMark}>
              <Text style={styles.logoText}>d</Text>
            </View>
            <Text style={styles.brandName}>Deck</Text>
          </View>

          <Text style={styles.sideHeading}>WORKSPACE</Text>

          <Pressable
            style={styles.navActive}
            onPress={() => setActiveCategory("All")}
          >
            <Text style={styles.navActiveText}>⌂ Home</Text>
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => setActiveCategory("All")}
          >
            <Text style={styles.navText}>▤ All documents</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <Text style={styles.navText}>◷ Recent</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <Text style={styles.navText}>☆ Favourites</Text>
          </Pressable>

          <Text style={[styles.sideHeading, { marginTop: 30 }]}>
            FILE TYPES
          </Text>

          {categories.map((category) => (
            <Pressable
              key={category.name}
              style={styles.navItem}
              onPress={() => setActiveCategory(category.name)}
            >
              <View
                style={[styles.sideDot, { backgroundColor: category.color }]}
              />
              <Text style={styles.navText}>{category.label}</Text>
            </Pressable>
          ))}

          <View style={styles.sidebarBottom}>
            <Text style={styles.navText}>⚙ Settings</Text>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.main}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: desktop ? 52 : 22 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topbar}>
          <View>
            {!desktop && (
              <View style={styles.mobileBrand}>
                <View style={styles.logoMark}>
                  <Text style={styles.logoText}>d</Text>
                </View>
                <Text style={styles.brandName}>Deck</Text>
              </View>
            )}
            <Text style={styles.breadcrumb}>WORKSPACE / HOME</Text>
          </View>
          <View style={styles.localStatus}>
            <View style={styles.statusDot} />
            <Text style={styles.localText}>Local library</Text>
          </View>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.heading}>Good to see you.</Text>
          <Text style={styles.description}>
            All your documents, in one place.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search documents"
            placeholderTextColor="#999999"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Text style={styles.clearButton}>✕</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <Text style={styles.sectionHint}>37 documents</Text>
        </View>

        <View style={styles.categoryGrid}>
          {categories.map((category) => (
            <Pressable
              key={category.name}
              onPress={() =>
                setActiveCategory(
                  activeCategory === category.name ? "All" : category.name,
                )
              }
              style={[
                styles.categoryCard,
                {
                  width: desktop ? "18.5%" : "48%",
                  borderColor:
                    activeCategory === category.name
                      ? category.color
                      : "#EAEAEA",
                },
              ]}
            >
              <View
                style={[styles.categoryIcon, { backgroundColor: category.bg }]}
              >
                <Text style={[styles.categoryCode, { color: category.color }]}>
                  {category.name}
                </Text>
              </View>
              <Text style={styles.categoryName}>{category.label}</Text>
              <Text style={styles.categoryCount}>{category.count} files</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent documents</Text>
          <Pressable onPress={() => setActiveCategory("All")}>
            <Text style={styles.viewAll}>View all</Text>
          </Pressable>
        </View>

        <View style={styles.filterRow}>
          {["All", "PDF", "DOC", "XLS", "PPT", "IMG", "TXT"].map((type) => (
            <Pressable
              key={type}
              onPress={() => setActiveCategory(type)}
              style={[
                styles.filter,
                activeCategory === type && styles.filterActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  activeCategory === type && styles.filterTextActive,
                ]}
              >
                {type}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.fileList}>
          {filteredFiles.length ? (
            filteredFiles.map((file) => {
              const theme = typeColors[file.type];

              return (
                <Pressable key={file.name} style={styles.fileRow}>
                  <View
                    style={[styles.fileIcon, { backgroundColor: theme.bg }]}
                  >
                    <Text style={[styles.fileType, { color: theme.color }]}>
                      {file.type}
                    </Text>
                  </View>

                  <View style={styles.fileDetails}>
                    <Text style={styles.fileName}>{file.name}</Text>
                    <Text style={styles.fileMeta}>{file.size}</Text>
                  </View>

                  <Text style={styles.fileDate}>{file.date}</Text>
                  <Text style={styles.more}>···</Text>
                </Pressable>
              );
            })
          ) : (
            <Text style={styles.emptyText}>No matching documents.</Text>
          )}
        </View>

        <Text style={styles.footer}>Deck · Your personal document library</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, flexDirection: "row", backgroundColor: "#FFFFFF" },

  sidebar: {
    width: 225,
    backgroundColor: "#FAFAFA",
    borderRightWidth: 1,
    borderRightColor: "#EEEEEE",
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 48,
  },
  logoMark: {
    width: 29,
    height: 29,
    borderRadius: 8,
    backgroundColor: "#222222",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: "#FFFFFF", fontSize: 20, fontWeight: "500" },
  brandName: { color: "#222222", fontSize: 19, fontWeight: "500" },
  sideHeading: {
    fontSize: 10,
    color: "#999999",
    letterSpacing: 1,
    marginBottom: 12,
    fontWeight: "500",
  },
  navActive: {
    backgroundColor: "#EEEEEE",
    borderRadius: 6,
    padding: 10,
    marginBottom: 5,
  },
  navActiveText: { color: "#222222", fontSize: 13, fontWeight: "500" },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 10,
    marginBottom: 3,
  },
  navText: { color: "#666666", fontSize: 13, fontWeight: "400" },
  sideDot: { width: 8, height: 8, borderRadius: 4 },
  sidebarBottom: { position: "absolute", bottom: 25, left: 20 },

  main: { flex: 1 },
  content: {
    paddingTop: 26,
    paddingBottom: 30,
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  },
  topbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mobileBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  breadcrumb: {
    color: "#999999",
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "400",
  },
  localStatus: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#5B9B69",
  },
  localText: { fontSize: 11, color: "#777777" },

  welcome: { marginTop: 48, marginBottom: 25 },
  heading: {
    fontSize: 28,
    color: "#222222",
    fontWeight: "400",
    letterSpacing: -0.7,
  },
  description: {
    fontSize: 13,
    color: "#888888",
    marginTop: 8,
    fontWeight: "400",
  },

  searchBox: {
    height: 44,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
  },
  searchIcon: { fontSize: 22, color: "#888888", marginRight: 9 },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#333333",
    fontWeight: "400",
    outlineStyle: "none",
  } as any,
  clearButton: { color: "#999999", padding: 5 },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 34,
    marginBottom: 15,
  },
  sectionTitle: { fontSize: 16, color: "#222222", fontWeight: "500" },
  sectionHint: { fontSize: 11, color: "#999999" },
  viewAll: { fontSize: 12, color: "#555555" },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  categoryCard: {
    minHeight: 105,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#EAEAEA",
    padding: 13,
    backgroundColor: "#FFFFFF",
  },
  categoryIcon: {
    width: 35,
    height: 30,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  categoryCode: { fontSize: 9, fontWeight: "500" },
  categoryName: { fontSize: 12, color: "#333333", fontWeight: "500" },
  categoryCount: { fontSize: 11, color: "#999999", marginTop: 5 },

  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 12,
  },
  filter: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: "#F5F5F5",
  },
  filterActive: { backgroundColor: "#EAEAEA" },
  filterText: { color: "#777777", fontSize: 10 },
  filterTextActive: { color: "#222222", fontWeight: "500" },

  fileList: { borderTopWidth: 1, borderTopColor: "#EEEEEE" },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
    gap: 12,
  },
  fileIcon: {
    width: 38,
    height: 38,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  fileType: { fontSize: 9, fontWeight: "500" },
  fileDetails: { flex: 1 },
  fileName: { color: "#333333", fontSize: 12, fontWeight: "400" },
  fileMeta: { color: "#999999", fontSize: 10, marginTop: 4 },
  fileDate: { color: "#999999", fontSize: 10 },
  more: { color: "#888888", fontSize: 18, marginLeft: 7 },
  emptyText: {
    textAlign: "center",
    padding: 25,
    color: "#999999",
    fontSize: 12,
  },

  footer: {
    marginTop: 45,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
    color: "#AAAAAA",
    fontSize: 10,
  },
});
