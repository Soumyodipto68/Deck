
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import {
  Roboto_400Regular,
  Roboto_500Medium,
} from "@expo-google-fonts/roboto";

import AppLayout from "../src/components/layout/AppLayout";

export default function RootLayout() {
  const [loaded] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
  });

  if (!loaded) return null;

  return (
    <AppLayout>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: {
            backgroundColor: "#FFFFFF",
          },
        }}
      />
    </AppLayout>
  );
}
