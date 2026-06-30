import React, { useState, useCallback } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import {
  MapView,
  Camera,
  PointAnnotation,
  ShapeSource,
  LineLayer,
} from "@rnmapbox/maps";
import secrets from "../secrets/secrets";

// Point de collecte fixe (exemple : entrepôt Fresh'App à Cotonou)
const ORIGIN = [2.4252, 6.3703];

export default function DirectionsScreen() {
  const [destination, setDestination] = useState(null);
  const [routeGeoJSON, setRouteGeoJSON] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null); // { distance, duration }
  const [loading, setLoading] = useState(false);

  const fetchRoute = useCallback(async (destCoord) => {
    setLoading(true);
    try {
      const coords = `${ORIGIN[0]},${ORIGIN[1]};${destCoord[0]},${destCoord[1]}`;
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?geometries=geojson&overview=full&access_token=${secrets.MAPBOX_ACCESS_TOKEN}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!data.routes || data.routes.length === 0) {
        console.warn("Aucun itinéraire trouvé");
        setLoading(false);
        return;
      }

      const route = data.routes[0];

      setRouteGeoJSON({
        type: "Feature",
        geometry: route.geometry, // LineString
      });

      setRouteInfo({
        distanceKm: (route.distance / 1000).toFixed(1),
        durationMin: Math.round(route.duration / 60),
      });
    } catch (err) {
      console.error("Erreur Directions API:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleMapPress = (e) => {
    const coord = e.geometry.coordinates;
    setDestination(coord);
    fetchRoute(coord);
  };

  return (
    <View style={styles.container}>
      <MapView style={styles.map} onPress={handleMapPress}>
        <Camera zoomLevel={12} centerCoordinate={ORIGIN} />

        {/* Marqueur point de départ */}
        <PointAnnotation id="origin" coordinate={ORIGIN}>
          <View style={[styles.marker, { backgroundColor: "#2ecc71" }]} />
        </PointAnnotation>

        {/* Marqueur destination */}
        {destination && (
          <PointAnnotation id="destination" coordinate={destination}>
            <View style={[styles.marker, { backgroundColor: "#e74c3c" }]} />
          </PointAnnotation>
        )}

        {/* Tracé de l'itinéraire */}
        {routeGeoJSON && (
          <ShapeSource id="routeSource" shape={routeGeoJSON}>
            <LineLayer
              id="routeLine"
              style={{
                lineColor: "#1e90ff",
                lineWidth: 4,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </ShapeSource>
        )}
      </MapView>

      <View style={styles.infoBar}>
        {loading && <ActivityIndicator color="#1e90ff" />}
        {!loading && !destination && (
          <Text style={styles.infoText}>
            Touchez la carte pour choisir une destination
          </Text>
        )}
        {!loading && routeInfo && (
          <Text style={styles.infoText}>
            {routeInfo.distanceKm} km — {routeInfo.durationMin} min en voiture
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  marker: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "white",
  },
  infoBar: {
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
  infoText: { fontSize: 15, fontWeight: "600" },
});
