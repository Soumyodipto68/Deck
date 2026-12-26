import { View, Text, StyleSheet } from "react-native";
import { colors, fonts } from "../../theme";

export type FileType = keyof typeof colors.fileTypes;

interface FileTypeIconProps {
  fileType?: FileType;
  type?: FileType;
  size?: "sm" | "md" | "lg";
}

const dimensions = {
  sm: { width: 34, height: 38, fontSize: 9 },
  md: { width: 42, height: 46, fontSize: 10 },
  lg: { width: 50, height: 54, fontSize: 12 },
};

export function FileTypeIcon({
  fileType,
  type,
  size = "md",
}: FileTypeIconProps) {
  const resolvedFileType = fileType ?? type ?? "TXT";
  const fileColor = colors.fileTypes[resolvedFileType];
  const dimension = dimensions[size];

  return (
    <View
      style={[
        styles.container,
        {
          width: dimension.width,
          height: dimension.height,
          backgroundColor: fileColor.background,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: fileColor.text,
            fontSize: dimension.fontSize,
          },
        ]}
      >
        {resolvedFileType}
      </Text>
    </View>
  );
}

export default FileTypeIcon;

const styles = StyleSheet.create({
  container: {
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: fonts.medium,
    letterSpacing: 0.2,
  },
});
