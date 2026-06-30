import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Text,
  ActivityIndicator,
} from "react-native";
import Mapbox, {
  MapView,
  Camera,
  ShapeSource,
  FillLayer,
  LineLayer,
  PointAnnotation,
} from "@rnmapbox/maps";
import secrets from "../secrets/secrets";

const ORIGIN = [2.4252, 6.3703]; // point de collecte fixe pour la démo
const DURATIONS = [15, 30, 45]; // minutes — l'API accepte jusqu'à 4 valeurs max

export default function IsochroneScreen() {
  const [isochroneData, setIsochroneData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchIsochrones = useCallback(async () => {
    setLoading(true);
    try {
      const contoursStr = DURATIONS.join(",");
      const url = `https://api.mapbox.com/isochrone/v1/mapbox/driving/${ORIGIN[0]},${ORIGIN[1]}?contours_minutes=${contoursStr}&polygons=true&access_token=${secrets.MAPBOX_ACCESS_TOKEN}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!data.features) {
        console.warn("Réponse isochrone invalide", data);
        setLoading(false);
        return;
      }

      setIsochroneData(data);
    } catch (err) {
      console.error("Erreur isochrone:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Couleurs par tranche (la plus large en dessous, la plus petite au-dessus)
  const getColor = (minutes) => {
    if (minutes === 45) return "rgba(231, 76, 60, 0.25)";
    if (minutes === 30) return "rgba(243, 156, 18, 0.3)";
    return "rgba(46, 204, 113, 0.4)";
  };

  return (
    <View style={styles.container}>
      <MapView style={styles.map}>
        <Camera zoomLevel={10} centerCoordinate={ORIGIN} />

        <PointAnnotation id="origin" coordinate={ORIGIN}>
          <View style={styles.originMarker} />
        </PointAnnotation>

        {isochroneData && (
          <ShapeSource id="isochroneSource" shape={isochroneData}>
            <FillLayer
              id="isochroneFill"
              style={{
                fillColor: [
                  "match",
                  ["get", "contour"],
                  15,
                  getColor(15),
                  30,
                  getColor(30),
                  45,
                  getColor(45),
                  "rgba(0,0,0,0.1)", // couleur par défaut
                ],
              }}
            />
            <LineLayer
              id="isochroneOutline"
              style={{
                lineColor: "#333",
                lineWidth: 1,
                lineOpacity: 0.5,
              }}
            />
          </ShapeSource>
        )}
      </MapView>

      <View style={styles.panel}>
        {loading ? (
          <ActivityIndicator color="#1e90ff" />
        ) : (
          <Pressable style={styles.btn} onPress={fetchIsochrones}>
            <Text style={styles.btnText}>
              Afficher les zones d'accessibilité (15/30/45 min)
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  originMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#1e90ff",
    borderWidth: 2,
    borderColor: "white",
  },
  panel: {
    position: "absolute",
    bottom: 30,
    left: 16,
    right: 16,
    backgroundColor: "white",
    padding: 14,
    borderRadius: 8,
    elevation: 4,
    alignItems: "center",
  },
  btn: {
    backgroundColor: "#1e90ff",
    padding: 14,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  btnText: { color: "white", fontWeight: "600", textAlign: "center" },
});
