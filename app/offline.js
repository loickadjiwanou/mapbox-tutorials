import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  SectionList,
  StatusBar,
} from "react-native";
import Mapbox, { MapView, Camera, offlineManager } from "@rnmapbox/maps";

// Régions groupées par zone géographique
const SECTIONS = [
  {
    title: "Sud",
    data: [
      {
        id: "cotonou",
        name: "Cotonou",
        bounds: [
          [2.55, 6.25],
          [2.3, 6.45],
        ],
        center: [2.4252, 6.3703],
      },
      {
        id: "porto-novo",
        name: "Porto-Novo",
        bounds: [
          [2.68, 6.45],
          [2.58, 6.55],
        ],
        center: [2.6253, 6.4969],
      },
      {
        id: "calavi",
        name: "Abomey-Calavi",
        bounds: [
          [2.4, 6.4],
          [2.3, 6.5],
        ],
        center: [2.3556, 6.4486],
      },
      {
        id: "ouidah",
        name: "Ouidah",
        bounds: [
          [2.13, 6.3],
          [2.03, 6.42],
        ],
        center: [2.0852, 6.3617],
      },
    ],
  },
  {
    title: "Centre",
    data: [
      {
        id: "bohicon",
        name: "Bohicon",
        bounds: [
          [2.12, 7.13],
          [2.02, 7.25],
        ],
        center: [2.0667, 7.1781],
      },
      {
        id: "abomey",
        name: "Abomey",
        bounds: [
          [2.0, 7.13],
          [1.9, 7.25],
        ],
        center: [1.9931, 7.1828],
      },
      {
        id: "savalou",
        name: "Savalou",
        bounds: [
          [1.92, 7.85],
          [1.82, 7.97],
        ],
        center: [1.8667, 7.9333],
      },
      {
        id: "dassa-zoume",
        name: "Dassa-Zoumè",
        bounds: [
          [2.23, 7.7],
          [2.13, 7.82],
        ],
        center: [2.1833, 7.75],
      },
    ],
  },
  {
    title: "Nord",
    data: [
      {
        id: "parakou",
        name: "Parakou",
        bounds: [
          [2.7, 9.27],
          [2.55, 9.42],
        ],
        center: [2.6253, 9.3372],
      },
      {
        id: "djougou",
        name: "Djougou",
        bounds: [
          [1.72, 9.62],
          [1.62, 9.74],
        ],
        center: [1.6661, 9.7086],
      },
      {
        id: "natitingou",
        name: "Natitingou",
        bounds: [
          [1.43, 10.27],
          [1.33, 10.39],
        ],
        center: [1.3792, 10.3042],
      },
      {
        id: "kandi",
        name: "Kandi",
        bounds: [
          [2.99, 11.07],
          [2.89, 11.19],
        ],
        center: [2.9386, 11.1342],
      },
      {
        id: "malanville",
        name: "Malanville",
        bounds: [
          [3.43, 11.81],
          [3.33, 11.93],
        ],
        center: [3.3833, 11.8667],
      },
    ],
  },
];

export default function OfflineScreen() {
  const [downloadedPacks, setDownloadedPacks] = useState({});
  const [downloadingId, setDownloadingId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [selectedRegion, setSelectedRegion] = useState(SECTIONS[0].data[0]);

  useEffect(() => {
    refreshPacksList();
  }, []);

  const refreshPacksList = async () => {
    const packs = await offlineManager.getPacks();
    const status = {};
    packs.forEach((pack) => {
      status[pack.name] = true;
    });
    setDownloadedPacks(status);
  };

  const downloadRegion = useCallback(async (region) => {
    setDownloadingId(region.id);
    setProgress(0);

    const options = {
      name: region.id,
      styleURL: Mapbox.StyleURL.Street,
      bounds: region.bounds,
      minZoom: 8,
      maxZoom: 14,
    };

    try {
      await offlineManager.createPack(
        options,
        (pack, status) => {
          const percent = (status.percentage || 0).toFixed(0);
          setProgress(percent);
          if (status.percentage === 100) {
            setDownloadingId(null);
            refreshPacksList();
            Alert.alert("Terminé", `${region.name} est disponible hors ligne.`);
          }
        },
        (pack, error) => {
          console.error("Erreur téléchargement pack:", error);
          setDownloadingId(null);
          Alert.alert("Erreur", `Échec du téléchargement pour ${region.name}.`);
        },
      );
    } catch (err) {
      console.error("Erreur createPack:", err);
      setDownloadingId(null);
    }
  }, []);

  const deletePack = useCallback(async (region) => {
    try {
      await offlineManager.deletePack(region.id);
      await refreshPacksList();
      Alert.alert(
        "Supprimé",
        `${region.name} a été retiré du stockage offline.`,
      );
    } catch (err) {
      console.error("Erreur suppression pack:", err);
    }
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" hidden={true} />
      <MapView style={styles.map}>
        <Camera
          zoomLevel={selectedRegion ? 9.5 : 6}
          centerCoordinate={selectedRegion?.center || [2.3, 9.3]}
        />
      </MapView>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Régions disponibles</Text>

        <SectionList
          sections={SECTIONS}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled
          renderSectionHeader={({ section: { title } }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionHeaderText}>{title}</Text>
            </View>
          )}
          renderItem={({ item }) => {
            const isDownloaded = !!downloadedPacks[item.id];
            const isDownloading = downloadingId === item.id;

            return (
              <Pressable
                style={[
                  styles.regionRow,
                  selectedRegion?.id === item.id && styles.regionRowSelected,
                ]}
                onPress={() => setSelectedRegion(item)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.regionName}>{item.name}</Text>
                  {isDownloading && (
                    <Text style={styles.regionStatus}>
                      Téléchargement... {progress}%
                    </Text>
                  )}
                  {!isDownloading && isDownloaded && (
                    <Text style={styles.regionStatusOk}>
                      ✅ Disponible hors ligne
                    </Text>
                  )}
                  {!isDownloading && !isDownloaded && (
                    <Text style={styles.regionStatus}>Non téléchargée</Text>
                  )}
                </View>

                {isDownloading ? (
                  <ActivityIndicator color="#1e90ff" />
                ) : isDownloaded ? (
                  <Pressable
                    style={styles.smallBtnDelete}
                    onPress={() => deletePack(item)}
                  >
                    <Text style={styles.smallBtnText}>Suppr.</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    style={styles.smallBtnDownload}
                    onPress={() => downloadRegion(item)}
                    disabled={downloadingId !== null}
                  >
                    <Text style={styles.smallBtnText}>Télécharger</Text>
                  </Pressable>
                )}
              </Pressable>
            );
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 0.4 },
  panel: { flex: 0.6, backgroundColor: "#fff", padding: 12 },
  panelTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  sectionHeader: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  sectionHeaderText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  regionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    gap: 8,
  },
  regionRowSelected: { backgroundColor: "#eef6ff" },
  regionName: { fontSize: 15, fontWeight: "600" },
  regionStatus: { fontSize: 12, color: "#888", marginTop: 2 },
  regionStatusOk: { fontSize: 12, color: "#2ecc71", marginTop: 2 },
  smallBtnDownload: {
    backgroundColor: "#1e90ff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  smallBtnDelete: {
    backgroundColor: "#e74c3c",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  smallBtnText: { color: "white", fontWeight: "600", fontSize: 12 },
});
