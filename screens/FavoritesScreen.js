import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MusicContext } from "../MusicContext";
import MiniPlayer from "../components/MiniPlayer";

export default function HomeScreen({ navigation }) {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const { playSong, currentSong } = useContext(MusicContext);

  async function fetchSongs() {
    try {
      const res = await fetch("http://10.0.0.33:5000/api/songs");
      const data = await res.json();
      setSongs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("❌ Lỗi tải nhạc:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchFavorites() {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const res = await fetch("http://10.0.0.33:5000/api/user/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setFavorites(data.map((s) => s._id));
      }
    } catch (err) {
      console.log("❌ Lỗi tải favorites:", err);
    }
  }

  async function toggleFavorite(songId) {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch(
        `http://10.0.0.33:5000/api/user/favorite/${songId}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (Array.isArray(data)) {
        setFavorites(data.map((s) => s._id));
      }
    } catch (err) {
      console.log("❌ Lỗi toggle favorite:", err);
    }
  }

  useEffect(() => {
    fetchSongs();
    fetchFavorites();
  }, []);

  if (loading)
    return (
      <ActivityIndicator style={{ flex: 1 }} size="large" color="#1DB954" />
    );

  return (
    <View style={styles.container}>
      {/* ✅ bỏ khoảng trắng thừa */}
      <Text style={styles.header}>Khám phá nhạc mới</Text>
      <FlatList
        data={songs}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => {
              if (!currentSong || currentSong._id !== item._id) {
                playSong(item, songs.indexOf(item), songs);
              }
              navigation.navigate("Player");
            }}
          >
            <Image source={{ uri: item.cover }} style={styles.cover} />
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.artist}>{item.artist}</Text>
            </View>
            <TouchableOpacity onPress={() => toggleFavorite(item._id)}>
              <Ionicons
                name={favorites.includes(item._id) ? "heart" : "heart-outline"}
                size={26}
                color={favorites.includes(item._id) ? "#E91E63" : "#666"}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
      <MiniPlayer navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9", padding: 15 },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#222",
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  cover: { width: 60, height: 60, borderRadius: 8 },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: 16, fontWeight: "bold", color: "#333" },
  artist: { fontSize: 14, color: "#777", marginTop: 2 },
});
