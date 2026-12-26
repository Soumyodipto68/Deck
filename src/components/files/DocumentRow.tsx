import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors, fonts } from "../../theme";
import { FileTypeIcon, type FileType } from "./FileTypeIcon";

export type DocumentRowProps = {
  name: string;
  fileType: FileType;
  modifiedAt: string;
  size: string;
  onPress?: () => void;
};

export function DocumentRow({
  name,
  fileType,
  modifiedAt,
  size,
  onPress,
}: DocumentRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && styles.pressed,
      ]}
    >
      <FileTypeIcon fileType={fileType} />
      <View style={styles.details}>
        <Text numberOfLines={1} style={styles.name}>
          {name}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {modifiedAt} · {size}
        </Text>
      </View>
      <Text accessibilityLabel="More options" style={styles.more}>
        ···
      </Text>
    </Pressable>
  );
}

export default DocumentRow;

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  details: {
    flex: 1,
  },
  name: {
    color: colors.foreground,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  meta: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 10,
    marginTop: 4,
  },
  more: {
    color: colors.secondary,
    fontSize: 18,
    marginLeft: 7,
  },
});
