import React, { useRef, useState } from "react";
import { StyleSheet, View, Pressable, Text, StatusBar } from "react-native";
import { MapView, Camera } from "@rnmapbox/maps";

export default function MapScreen() {
  const cameraRef = useRef(null);
  const [zoomLevel, setZoomLevel] = useState(12);

  const zoomIn = () => {
    const newZoom = Math.min(zoomLevel + 1, 20); // 20 = zoom max raisonnable
    setZoomLevel(newZoom);
    cameraRef.current?.setCamera({
      zoomLevel: newZoom,
      animationDuration: 300,
    });
  };

  const zoomOut = () => {
    const newZoom = Math.max(zoomLevel - 1, 2); // 2 = zoom min raisonnable
    setZoomLevel(newZoom);
    cameraRef.current?.setCamera({
      zoomLevel: newZoom,
      animationDuration: 300,
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" hidden={true} />
      <MapView style={styles.map}>
        <Camera
          ref={cameraRef}
          zoomLevel={zoomLevel}
          centerCoordinate={[2.4252, 6.3703]} // Cotonou
        />
      </MapView>

      {/* Contrôles de zoom */}
      <View style={styles.zoomControls}>
        <Pressable style={styles.zoomBtn} onPress={zoomIn}>
          <Text style={styles.zoomBtnText}>+</Text>
        </Pressable>
        <View style={styles.zoomDivider} />
        <Pressable style={styles.zoomBtn} onPress={zoomOut}>
          <Text style={styles.zoomBtnText}>−</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  zoomControls: {
    position: "absolute",
    right: 16,
    bottom: "8%",
    backgroundColor: "white",
    borderRadius: 8,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    overflow: "hidden",
  },
  zoomBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  zoomBtnText: {
    fontSize: 22,
    fontWeight: "600",
    color: "#1e90ff",
  },
  zoomDivider: {
    height: 1,
    backgroundColor: "#eee",
  },
});
