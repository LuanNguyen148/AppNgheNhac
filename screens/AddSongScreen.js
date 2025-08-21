import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AddSongScreen({ setIsLoggedIn }) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [cover, setCover] = useState("");
  const [audio, setAudio] = useState("");
  const [songs, setSongs] = useState([]);
  const [editId, setEditId] = useState(null); // ✅ lưu id đang sửa

  async function fetchSongs() {
    try {
      const res = await fetch("http://10.0.0.33:5000/api/songs");
      const data = await res.json();
      setSongs(data);
    } catch (err) {
      console.log("❌ Lỗi load nhạc:", err);
    }
  }

  useEffect(() => {
    fetchSongs();
  }, []);

  const handleSaveSong = async () => {
    if (!title || !artist || !cover || !audio) {
      Alert.alert("⚠️ Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        Alert.alert("❌ Bạn chưa đăng nhập!");
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("role");
        setIsLoggedIn(false);
        return;
      }

      let url = "http://10.0.0.33:5000/api/songs";
      let method = "POST";

      if (editId) {
        // nếu đang edit → gọi PUT
        url = `http://10.0.0.33:5000/api/songs/${editId}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, artist, cover, audio }),
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert("❌ Lỗi", data.msg || "Có lỗi xảy ra");
        return;
      }

      Alert.alert(editId ? "✅ Cập nhật thành công!" : "✅ Thêm bài hát thành công!");
      setTitle("");
      setArtist("");
      setCover("");
      setAudio("");
      setEditId(null);
      fetchSongs(); // refresh list
    } catch (error) {
      Alert.alert("🚨 Lỗi kết nối server");
      console.error(error);
    }
  };

  const handleDeleteSong = async (id) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch(`http://10.0.0.33:5000/api/songs/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        Alert.alert("❌ Lỗi xóa bài hát", data.msg || "Có lỗi xảy ra");
        return;
      }
      Alert.alert("✅ Đã xóa bài hát");
      fetchSongs();
    } catch (error) {
      console.error(error);
      Alert.alert("🚨 Lỗi server khi xóa");
    }
  };

  const handleEditSong = (song) => {
    setEditId(song._id);
    setTitle(song.title);
    setArtist(song.artist);
    setCover(song.cover);
    setAudio(song.audio);
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 20 }}>
        {editId ? "✏️ Sửa bài hát" : "➕ Thêm bài hát mới"}
      </Text>

      <TextInput placeholder="Tên bài hát" value={title} onChangeText={setTitle} style={styles.input} />
      <TextInput placeholder="Ca sĩ" value={artist} onChangeText={setArtist} style={styles.input} />
      <TextInput placeholder="Link ảnh bìa" value={cover} onChangeText={setCover} style={styles.input} />
      <TextInput placeholder="Link file nhạc" value={audio} onChangeText={setAudio} style={styles.input} />

      <Button title={editId ? "Lưu thay đổi" : "Thêm bài hát"} onPress={handleSaveSong} />

      {/* Danh sách bài hát */}
      <Text style={{ fontSize: 18, fontWeight: "bold", marginTop: 30, marginBottom: 10 }}>
        📃 Danh sách bài hát
      </Text>
      <FlatList
        data={songs}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.songItem}>
            <Image source={{ uri: item.cover }} style={styles.cover} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.artist}>{item.artist}</Text>
            </View>
            <TouchableOpacity onPress={() => handleEditSong(item)} style={styles.btn}>
              <Text style={{ color: "blue", fontWeight: "bold" }}>Sửa</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDeleteSong(item._id)} style={styles.btn}>
              <Text style={{ color: "red", fontWeight: "bold" }}>Xóa</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, marginBottom: 10, padding: 10, borderRadius: 5 },
  songItem: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  cover: { width: 50, height: 50, borderRadius: 5 },
  title: { fontSize: 16, fontWeight: "bold" },
  artist: { fontSize: 14, color: "gray" },
  btn: { marginHorizontal: 5 },
});
