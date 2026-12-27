import { useEffect } from "react";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";

import {
  Roboto_400Regular,
  Roboto_500Medium,
} from "@expo-google-fonts/roboto";

import AppLayout from "../src/components/layout/AppLayout";
import { initializeDatabase } from "../src/database/database";

export default function RootLayout() {
  const [loaded] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
  });

  useEffect(() => {
    initializeDatabase().catch((error) => {
      console.error("Database initialization failed:", error);
    });
  }, []);

  if (!loaded) return null;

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
