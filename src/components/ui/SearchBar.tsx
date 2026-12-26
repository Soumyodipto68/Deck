import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
} from "react-native";
import { Search, X } from "lucide-react-native";

import { colors, fonts } from "../../theme";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = "Search documents...",
  onSubmit,
}: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Search
        size={18}
        color={colors.secondary}
        strokeWidth={1.8}
      />

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        underlineColorAndroid="transparent"
      />

      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText("")}
          hitSlop={10}
          style={styles.clearButton}
        >
          <X size={17} color={colors.secondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 13,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
  },

  input: {
    flex: 1,
    height: "100%",
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.foreground,
    outlineStyle: "none",
  } as any,

  clearButton: {
    padding: 3,
    alignItems: "center",
    justifyContent: "center",
  },
});
