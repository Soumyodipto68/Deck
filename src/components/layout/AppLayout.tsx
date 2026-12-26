
import { ReactNode } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { usePathname, router } from "expo-router";
import {
  Home,
  Files,
  Clock3,
  Star,
  Settings,
} from "lucide-react-native";

import { colors, fonts } from "../../theme";

interface AppLayoutProps {
  children: ReactNode;
}

const navigation = [
  { label: "Home", path: "/", icon: Home },
  { label: "All Documents", path: "/documents", icon: Files },
  { label: "Recent", path: "/recent", icon: Clock3 },
  { label: "Favourites", path: "/favourites", icon: Star },
];

export default function AppLayout({ children }: AppLayoutProps) {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isDesktop = width >= 850;

  return (
    <View style={styles.container}>
      {isDesktop && (
        <View style={styles.sidebar}>
          <Text style={styles.logo}>Deck.</Text>

          <Text style={styles.sectionLabel}>WORKSPACE</Text>

          {navigation.map((item) => (
            <NavigationItem
              key={item.path}
              {...item}
              active={
                item.path === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.path)
              }
            />
          ))}

          <View style={styles.sidebarBottom}>
            <NavigationItem
              label="Settings"
              path="/settings"
              icon={Settings}
              active={pathname === "/settings"}
            />
          </View>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.page}>{children}</View>

        {!isDesktop && (
          <View style={styles.bottomBar}>
            {navigation.map((item) => (
              <NavigationItem
                key={item.path}
                {...item}
                compact
                active={
                  item.path === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.path)
                }
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function NavigationItem({
  label,
  path,
  icon: Icon,
  active,
  compact = false,
}: {
  label: string;
  path: string;
  icon: React.ComponentType<any>;
  active: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      onPress={() => router.push(path as any)}
      style={[
        compact ? styles.bottomItem : styles.sidebarItem,
        active && !compact && styles.activeSidebarItem,
      ]}
    >
      <Icon
        size={compact ? 19 : 17}
        color={active ? colors.foreground : colors.secondary}
        strokeWidth={1.8}
      />

      <Text
        style={[
          compact ? styles.bottomLabel : styles.sidebarLabel,
          active && styles.activeLabel,
        ]}
      >
        {compact ? label.split(" ")[0] : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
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

  sectionLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.muted,
    marginBottom: 10,
  },

  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 11,
    borderRadius: 7,
  },

  activeSidebarItem: {
    backgroundColor: "#F3F3F3",
  },

  sidebarLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.secondary,
  },

  activeLabel: {
    color: colors.foreground,
    fontFamily: fonts.medium,
  },

  sidebarBottom: {
    marginTop: "auto",
    paddingBottom: 25,
  },

  content: {
    flex: 1,
  },

  page: {
    flex: 1,
  },

  bottomBar: {
    height: 65,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 5,
  },

  bottomItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 7,
  },

  bottomLabel: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.secondary,
  },
});
