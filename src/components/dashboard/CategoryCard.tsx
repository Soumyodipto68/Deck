import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import { colors, fonts } from "../../theme";
import FileTypeIcon, {
  FileType,
} from "../files/FileTypeIcon";

interface CategoryCardProps {
  fileType: FileType;
  label: string;
  count: number;
  onPress?: () => void;
}

export default function CategoryCard({
  fileType,
  label,
  count,
  onPress,
}: CategoryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.topRow}>
        <FileTypeIcon fileType={fileType} size="md" />
        <Text style={styles.arrow}>↗</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>

        <Text style={styles.count}>
          {count} {count === 1 ? "file" : "files"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 140,
    padding: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    gap: 18,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  arrow: {
    fontSize: 16,
    color: colors.muted,
  },

  details: {
    gap: 5,
  },

  label: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.foreground,
  },

  count: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },

  pressed: {
    opacity: 0.65,
  },
});
