
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  Moon,
  FolderOpen,
  HardDrive,
  Info,
  ChevronRight,
  ScanSearch,
  ShieldCheck,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { colors, fonts } from "../src/theme";

type SettingItemProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
  onPress?: () => void;
};

function SettingItem({
  icon,
  title,
  description,
  onPress,
}: SettingItemProps) {
  return (
    <Pressable
      style={styles.settingItem}
      onPress={onPress}
    >
      <View style={styles.settingIcon}>{icon}</View>

      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>
          {description}
        </Text>
      </View>

      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>PREFERENCES</Text>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>
          Manage your Deck experience.
        </Text>
      </View>

      <SectionTitle>Appearance</SectionTitle>

      <View style={styles.group}>
        <SettingItem
          icon={<Moon size={19} color={colors.foreground} />}
          title="Theme"
          description="Light appearance"
        />
      </View>

      <SectionTitle>Library</SectionTitle>

      <View style={styles.group}>
        <SettingItem
          icon={<FolderOpen size={19} color={colors.foreground} />}
          title="Manage folders"
          description="Choose folders to scan"
        />

        <View style={styles.separator} />

        <SettingItem
          icon={<ScanSearch size={19} color={colors.foreground} />}
          title="Document scanning"
          description="Manage library scanning"
        />
      </View>

      <SectionTitle>Storage</SectionTitle>

      <View style={styles.group}>
        <SettingItem
          icon={<HardDrive size={19} color={colors.foreground} />}
          title="Storage usage"
          description="View document storage information"
        />
      </View>

      <SectionTitle>Privacy & Security</SectionTitle>

      <View style={styles.group}>
        <SettingItem
          icon={<ShieldCheck size={19} color={colors.foreground} />}
          title="Privacy"
          description="Your documents stay on your device"
        />
      </View>

      <SectionTitle>Developer</SectionTitle>

      <View style={styles.group}>
        <SettingItem
          icon={<HardDrive size={19} color={colors.foreground} />}
          title="Database Test"
          description="Run database regression tests"
          onPress={() => router.push("/database-test")}
        />
      </View>

      <SectionTitle>About</SectionTitle>

      <View style={styles.group}>
        <SettingItem
          icon={<Info size={19} color={colors.foreground} />}
          title="About Deck"
          description="Version 1.0.0"
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerTitle}>Deck</Text>
        <Text style={styles.footerText}>
          Your documents. One place.
        </Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>
    </ScrollView>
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
  header: {
    marginBottom: 30,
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
  sectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.secondary,
    marginBottom: 12,
    marginTop: 24,
  },
  group: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    gap: 13,
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  settingContent: {
    flex: 1,
    gap: 4,
  },
  settingTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.foreground,
  },
  settingDescription: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
  footer: {
    alignItems: "center",
    marginTop: 44,
  },
  footerTitle: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.foreground,
  },
  footerText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.secondary,
    marginTop: 5,
  },
  version: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
    marginTop: 12,
  },
});
