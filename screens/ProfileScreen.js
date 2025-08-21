import React, { useEffect, useState, useContext } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MusicContext } from "../MusicContext";

export default function ProfileScreen({ navigation, setIsLoggedIn }) {
  const [user, setUser] = useState(null);
  const { resetPlayer } = useContext(MusicContext);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("role");
    resetPlayer(); // 🔇 dừng nhạc khi logout
    setIsLoggedIn(false);
  };

  useEffect(() => {
    async function loadUser() {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch("http://10.0.0.33:5000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUser(data);
    }
    loadUser();
  }, []);

  return (
    <View style={styles.container}>
      {user && (
        <>
          {/* Header */}
          <View style={styles.header}>
            <Image
              source={{
                uri:
                  user.avatar ||
                  (user.gender === "Nam"
                    ? "https://cdn-icons-png.flaticon.com/512/147/147144.png"
                    : "https://cdn-icons-png.flaticon.com/512/4140/4140048.png"),
              }}
              style={styles.avatar}
            />
            <Text style={styles.greeting}>👋 Chào {user.name}</Text>
          </View>

          {/* Thông tin */}
          <View style={styles.infoBox}>
            <Text style={styles.info}>📧 {user.email}</Text>
            <Text style={styles.info}>⚧ {user.gender}</Text>
          </View>

          {/* Các nút */}
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate("EditProfile")}
          >
            <Text style={styles.actionText}>✏️ Sửa thông tin cá nhân</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate("Favorites")}
          >
            <Text style={styles.actionText}>❤️ Bài hát yêu thích</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate("ChangePassword")}
          >
            <Text style={styles.actionText}>🔑 Đổi mật khẩu</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f9f9f9" },
  header: { alignItems: "center", marginBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  greeting: { fontSize: 20, fontWeight: "bold", color: "#222" },
  infoBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
  },
  info: { fontSize: 16, marginBottom: 5, color: "#444" },
  actionBtn: {
    backgroundColor: "#1DB954",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  actionText: { color: "#fff", fontSize: 16, textAlign: "center" },
  logoutBtn: {
    backgroundColor: "#E53935",
    padding: 12,
    borderRadius: 10,
    marginTop: 20,
  },
  logoutText: { color: "#fff", fontSize: 16, textAlign: "center" },
});
