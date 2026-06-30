import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StatusBar,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

export default function Home() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" hidden={false} />
      <Text style={styles.title}>MapBox Tutorials</Text>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Pressable style={styles.button} onPress={() => router.push("/map")}>
          <Text style={styles.buttonText}>Voir la carte</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => router.push("/search")}>
          <Text style={styles.buttonText}>Recherche d'adresse</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/directions")}
        >
          <Text style={styles.buttonText}>Itinéraire</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => router.push("/matrix")}>
          <Text style={styles.buttonText}>Producteurs les plus proches</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/matrix-dynamic")}
        >
          <Text style={styles.buttonText}>Point de collecte dynamique</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/clustering")}
        >
          <Text style={styles.buttonText}>Clustering</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/offline")}
        >
          <Text style={styles.buttonText}>Mode offline</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/isochrone")}
        >
          <Text style={styles.buttonText}>Isochrones</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    marginBottom: 30,
    textAlign: "center",
    fontWeight: "bold",
  },
  scrollContent: {
    alignItems: "center",
    gap: 16,
    paddingBottom: 40,
  },
  button: {
    width: 240,
    padding: 12,
    alignItems: "center",
    backgroundColor: "#1e90ff",
    borderRadius: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
  },
});
