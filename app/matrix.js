import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
  StatusBar,
} from "react-native";
import { MapView, Camera, PointAnnotation } from "@rnmapbox/maps";
import secrets from "../secrets/secrets";

// Point de collecte fixe
const ORIGIN = {
  id: "origin",
  name: "Point de collecte (Cotonou)",
  coord: [2.4252, 6.3703],
};

// Exemple de producteurs (à remplacer par tes vraies données, ex: depuis ta BDD)
const PRODUCERS = [
  { id: "p1", name: "Producteur Dantokpa", coord: [2.4347, 6.3622] },
  { id: "p2", name: "Producteur Akpakpa", coord: [2.4486, 6.3667] },
  { id: "p3", name: "Producteur Calavi", coord: [2.3556, 6.4486] },
  { id: "p4", name: "Producteur Porto-Novo", coord: [2.6253, 6.4969] },
  { id: "p5", name: "Producteur Ouidah", coord: [2.0852, 6.3617] },
];

export default function MatrixScreen() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  const fetchMatrix = useCallback(async () => {
    setLoading(true);
    try {
      // Le point 0 est toujours l'origine, suivi des producteurs
      const allPoints = [ORIGIN, ...PRODUCERS];
      const coordsStr = allPoints.map((p) => p.coord.join(",")).join(";");

      const url = `https://api.mapbox.com/directions-matrix/v1/mapbox/driving/${coordsStr}?sources=0&annotations=distance,duration&access_token=${secrets.MAPBOX_ACCESS_TOKEN}`;
      // sources=0 : on ne calcule que depuis l'origine (index 0) vers tous les autres
      // ça évite de calculer inutilement les distances entre producteurs entre eux

      const res = await fetch(url);
      const data = await res.json();

      if (!data.distances || !data.durations) {
        console.warn("Réponse Matrix API invalide", data);
        setLoading(false);
        return;
      }

      // data.distances[0] = tableau des distances depuis l'origine vers chaque point
      // index 0 = origine elle-même (toujours 0), donc on décale de 1
      const distances = data.distances[0];
      const durations = data.durations[0];

      const enriched = PRODUCERS.map((producer, i) => ({
        ...producer,
        distanceKm:
          distances[i + 1] != null
            ? (distances[i + 1] / 1000).toFixed(1)
            : null,
        durationMin:
          durations[i + 1] != null ? Math.round(durations[i + 1] / 60) : null,
      }));

      // Tri du plus proche au plus loin (les null/unreachable à la fin)
      enriched.sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });

      setResults(enriched);
    } catch (err) {
      console.error("Erreur Matrix API:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMatrix();
  }, [fetchMatrix]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" hidden={true} />
      <MapView style={styles.map}>
        <Camera zoomLevel={10.5} centerCoordinate={ORIGIN.coord} />

        <PointAnnotation id={ORIGIN.id} coordinate={ORIGIN.coord}>
          <View style={[styles.marker, { backgroundColor: "#2ecc71" }]} />
        </PointAnnotation>

        {results.map((producer) => (
          <PointAnnotation
            key={producer.id}
            id={producer.id}
            coordinate={producer.coord}
            onSelected={() => setSelectedId(producer.id)}
          >
            <View
              style={[
                styles.marker,
                {
                  backgroundColor:
                    selectedId === producer.id ? "#f39c12" : "#e74c3c",
                },
              ]}
            />
          </PointAnnotation>
        ))}
      </MapView>

      <View style={styles.listContainer}>
        {loading ? (
          <ActivityIndicator color="#1e90ff" style={{ padding: 20 }} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <Pressable
                style={[
                  styles.row,
                  selectedId === item.id && styles.rowSelected,
                ]}
                onPress={() => setSelectedId(item.id)}
              >
                <View style={styles.rank}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  <Text style={styles.rowSub}>
                    {item.distanceKm !== null
                      ? `${item.distanceKm} km — ${item.durationMin} min`
                      : "Inaccessible"}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 0.5 },
  marker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "white",
  },
  listContainer: { flex: 0.5, backgroundColor: "#fff" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    gap: 12,
  },
  rowSelected: { backgroundColor: "#fff8e8" },
  rank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#1e90ff",
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: { color: "white", fontWeight: "bold", fontSize: 13 },
  rowName: { fontSize: 15, fontWeight: "600" },
  rowSub: { fontSize: 13, color: "#666", marginTop: 2 },
});
