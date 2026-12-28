import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { Roboto_400Regular, Roboto_500Medium } from "@expo-google-fonts/roboto";

import AppLayout from "../src/components/layout/AppLayout";
import { initializeDatabase } from "../src/database/database";

export default function RootLayout() {
  const [loaded] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
  });

  const [databaseStatus, setDatabaseStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  const [databaseError, setDatabaseError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    initializeDatabase()
      .then(() => {
        if (isMounted) {
          setDatabaseStatus("ready");
          setDatabaseError("");
        }
      })
      .catch((error) => {
        console.error("Database initialization failed:", error);

        if (isMounted) {
          setDatabaseError(
            error instanceof Error
              ? error.message
              : "An unknown database error occurred.",
          );
          setDatabaseStatus("error");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  if (!loaded || databaseStatus === "loading") {
    return null;
  }

  if (databaseStatus === "error") {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Unable to initialize Deck</Text>

        <Text style={styles.errorMessage}>
          Deck couldnt initialize its local database.
        </Text>

        <Text style={styles.errorDetails}>{databaseError}</Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => {
            setDatabaseStatus("loading");
            setRetryCount((count) => count + 1);
          }}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <AppLayout>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: { backgroundColor: "#FFFFFF" },
        }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "500",
    color: "#202020",
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: "#777777",
    textAlign: "center",
  },
  errorDetails: {
    fontSize: 12,
    color: "#A0A0A0",
    textAlign: "center",
    marginTop: 12,
  },
  retryButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#202020",
    borderRadius: 8,
  },
  retryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
});
