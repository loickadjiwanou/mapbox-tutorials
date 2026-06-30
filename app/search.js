import React, { useState, useCallback, useRef } from "react";
import {
  View,
  TextInput,
  FlatList,
  Text,
  Pressable,
  StyleSheet,
  Keyboard,
  StatusBar,
} from "react-native";
import { MapView, Camera, PointAnnotation } from "@rnmapbox/maps";
import { generateUUID } from "../utils/uuid";
import secrets from "../secrets/secrets";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedCoord, setSelectedCoord] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState("");
  const sessionToken = useRef(generateUUID());
  const debounceTimer = useRef(null);

  // Recherche avec debounce pour éviter de spammer l'API à chaque frappe
  const handleSearch = useCallback((text) => {
    setQuery(text);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (text.length < 3) {
      setSuggestions([]);
      return;
    }

    debounceTimer.current = setTimeout(async () => {
      try {
        const url = `https://api.mapbox.com/search/searchbox/v1/suggest?q=${encodeURIComponent(
          text,
        )}&access_token=${secrets.MAPBOX_ACCESS_TOKEN}&session_token=${
          sessionToken.current
          // }&language=fr&country=bj&proximity=2.4252,6.3703&limit=6`;
        }&language=fr&limit=6`;
        // proximity = Cotonou, pour prioriser les résultats proches
        // country=bj = limite les résultats au Bénin

        const res = await fetch(url);
        const data = await res.json();
        setSuggestions(data.suggestions || []);
      } catch (err) {
        console.error("Erreur recherche:", err);
      }
    }, 300); // attend 300ms après la dernière frappe
  }, []);

  // Récupère les coordonnées précises d'une suggestion sélectionnée
  const handleSelect = async (suggestion) => {
    Keyboard.dismiss();
    setSuggestions([]);
    setQuery(suggestion.name);

    try {
      const url = `https://api.mapbox.com/search/searchbox/v1/retrieve/${suggestion.mapbox_id}?access_token=${secrets.MAPBOX_ACCESS_TOKEN}&session_token=${sessionToken.current}`;

      const res = await fetch(url);
      const data = await res.json();
      const feature = data.features[0];
      const [lng, lat] = feature.geometry.coordinates;

      setSelectedCoord([lng, lat]);
      setSelectedAddress(
        feature.properties.full_address || feature.properties.name,
      );

      // Nouvelle session pour la prochaine recherche
      sessionToken.current = generateUUID();
    } catch (err) {
      console.error("Erreur retrieve:", err);
    }
  };

  // Reverse geocoding : tap sur la carte → adresse
  const handleMapPress = async (e) => {
    const [lng, lat] = e.geometry.coordinates;

    try {
      const url = `https://api.mapbox.com/search/geocode/v6/reverse?longitude=${lng}&latitude=${lat}&access_token=${secrets.MAPBOX_ACCESS_TOKEN}&language=fr`;

      const res = await fetch(url);
      const data = await res.json();
      const feature = data.features[0];

      setSelectedCoord([lng, lat]);
      setSelectedAddress(
        feature?.properties?.full_address || "Adresse inconnue",
      );
      setQuery("");
    } catch (err) {
      console.error("Erreur reverse geocoding:", err);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" hidden={true} />
      <View style={styles.searchBox}>
        <TextInput
          style={styles.input}
          placeholder="Rechercher une adresse..."
          value={query}
          onChangeText={handleSearch}
        />
        {suggestions.length > 0 && (
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.mapbox_id}
            style={styles.suggestionsList}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={styles.suggestionItem}
                onPress={() => handleSelect(item)}
              >
                <Text style={styles.suggestionName}>{item.name}</Text>
                <Text style={styles.suggestionAddress}>
                  {item.full_address || item.place_formatted}
                </Text>
              </Pressable>
            )}
          />
        )}
      </View>

      <MapView style={styles.map} onPress={handleMapPress}>
        <Camera
          zoomLevel={selectedCoord ? 15 : 12}
          centerCoordinate={selectedCoord || [2.4252, 6.3703]}
          animationMode="flyTo"
          animationDuration={1000}
        />
        {selectedCoord && (
          <PointAnnotation id="selected-point" coordinate={selectedCoord}>
            <View style={styles.marker} />
          </PointAnnotation>
        )}
      </MapView>

      {selectedAddress ? (
        <View style={styles.addressBar}>
          <Text style={styles.addressText}>{selectedAddress}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  searchBox: {
    position: "absolute",
    top: 50,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  input: {
    backgroundColor: "white",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  suggestionsList: {
    backgroundColor: "white",
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 250,
    elevation: 4,
  },
  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  suggestionName: { fontWeight: "bold", fontSize: 15 },
  suggestionAddress: { color: "#666", fontSize: 13 },
  marker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#1e90ff",
    borderWidth: 2,
    borderColor: "white",
  },
  addressBar: {
    position: "absolute",
    bottom: 30,
    left: 16,
    right: 16,
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    elevation: 4,
  },
  addressText: { fontSize: 14 },
});
