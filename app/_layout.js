import { Stack } from "expo-router";
import Mapbox from "@rnmapbox/maps";
import secrets from "../secrets/secrets";

Mapbox.setAccessToken(secrets.MAPBOX_ACCESS_TOKEN);

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="map" />
      <Stack.Screen name="search" />
      <Stack.Screen name="directions" />
      <Stack.Screen name="matrix" />
      <Stack.Screen name="matrix-dynamic" />
      <Stack.Screen name="clustering" />
      <Stack.Screen name="offline" />
      <Stack.Screen name="isochrone" />
    </Stack>
  );
}
