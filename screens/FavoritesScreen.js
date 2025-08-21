import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    async function loadFavorites() {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch("http://10.0.0.33:5000/api/user/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setFavorites(data);
    }
    loadFavorites();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>❤️ Danh sách yêu thích</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.songItem}>
            <Image source={{ uri: item.cover }} style={styles.cover} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.songTitle}>{item.title}</Text>
              <Text style={styles.artist}>{item.artist}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  songItem: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  cover: { width: 50, height: 50, borderRadius: 5 },
  songTitle: { fontSize: 16, fontWeight: "bold" },
  artist: { fontSize: 14, color: "gray" },
});
