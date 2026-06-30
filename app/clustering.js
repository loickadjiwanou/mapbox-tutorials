import React, { useState, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import Mapbox, {
  MapView,
  Camera,
  ShapeSource,
  CircleLayer,
  SymbolLayer,
} from "@rnmapbox/maps";

// Génère des points aléatoires autour de Cotonou pour la démo
function generateFakeProducers(count) {
  const features = [];
  for (let i = 0; i < count; i++) {
    const lng = 2.4252 + (Math.random() - 0.5) * 0.6;
    const lat = 6.3703 + (Math.random() - 0.5) * 0.6;
    features.push({
      type: "Feature",
      properties: { id: `p${i}`, name: `Producteur ${i + 1}` },
      geometry: { type: "Point", coordinates: [lng, lat] },
    });
  }
  return { type: "FeatureCollection", features };
}

const PRODUCERS_GEOJSON = generateFakeProducers(150);

export default function ClusteringScreen() {
  const [selectedProducer, setSelectedProducer] = useState(null);

  const onPointPress = useCallback((e) => {
    const feature = e.features?.[0];
    if (feature?.properties?.point_count) {
      // C'est un cluster, pas un point individuel — on ignore ici
      // (on pourrait zoomer dessus, voir plus bas)
      return;
    }
    if (feature?.properties?.name) {
      setSelectedProducer(feature.properties.name);
    }
  }, []);

  return (
    <View style={styles.container}>
      <MapView style={styles.map}>
        <Camera zoomLevel={9} centerCoordinate={[2.4252, 6.3703]} />

        <ShapeSource
          id="producersSource"
          shape={PRODUCERS_GEOJSON}
          cluster={true}
          clusterRadius={50}
          clusterMaxZoomLevel={14}
          onPress={onPointPress}
        >
          {/* Cercles pour les clusters (groupes de points) */}
          <CircleLayer
            id="clusterCircles"
            filter={["has", "point_count"]}
            style={{
              circleColor: [
                "step",
                ["get", "point_count"],
                "#51bbd6", // < 10 points
                10,
                "#f1c40f", // 10-49 points
                50,
                "#e74c3c", // 50+ points
              ],
              circleRadius: [
                "step",
                ["get", "point_count"],
                16, // rayon de base
                10,
                22,
                50,
                28,
              ],
            }}
          />

          {/* Texte du nombre de points dans chaque cluster */}
          <SymbolLayer
            id="clusterCount"
            filter={["has", "point_count"]}
            style={{
              textField: ["get", "point_count_abbreviated"],
              textSize: 14,
              textColor: "#fff",
              textAllowOverlap: true,
              textIgnorePlacement: true,
            }}
          />

          {/* Points individuels (non groupés) */}
          <CircleLayer
            id="singlePoint"
            filter={["!", ["has", "point_count"]]}
            style={{
              circleColor: "#1e90ff",
              circleRadius: 8,
              circleStrokeWidth: 2,
              circleStrokeColor: "#fff",
            }}
          />
        </ShapeSource>
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});
