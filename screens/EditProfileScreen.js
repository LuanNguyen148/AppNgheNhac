import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function ChangePasswordScreen({ navigation }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState({ old: false, new: false, confirm: false });

  async function handleChangePassword() {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch("http://10.0.0.33:5000/api/user/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert("✅ Thành công", "Đổi mật khẩu thành công");
        navigation.goBack();
      } else {
        Alert.alert("❌ Lỗi", data.msg || "Không thể đổi mật khẩu");
      }
    } catch (err) {
      Alert.alert("❌ Lỗi", err.message);
    }
  }

  return (
    <ImageBackground
      source={{ uri: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4" }}
      style={styles.background}
      blurRadius={3}
    >
      <View style={styles.overlay}>
        {/* ✅ Text bọc đúng */}
        <Text style={styles.title}>🔒 Đổi mật khẩu</Text>

        {/* Mật khẩu cũ */}
        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.icon} />
          <TextInput
            style={styles.inputField}
            placeholder="Mật khẩu cũ"
            value={oldPassword}
            onChangeText={setOldPassword}
            secureTextEntry={!show.old}
            placeholderTextColor="#aaa"
          />
          <TouchableOpacity onPress={() => setShow({ ...show, old: !show.old })}>
            <Ionicons name={show.old ? "eye-off" : "eye"} size={22} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Mật khẩu mới */}
        <View style={styles.inputContainer}>
          <Ionicons name="key-outline" size={20} color="#666" style={styles.icon} />
          <TextInput
            style={styles.inputField}
            placeholder="Mật khẩu mới"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!show.new}
            placeholderTextColor="#aaa"
          />
          <TouchableOpacity onPress={() => setShow({ ...show, new: !show.new })}>
            <Ionicons name={show.new ? "eye-off" : "eye"} size={22} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Xác nhận mật khẩu mới */}
        <View style={styles.inputContainer}>
          <Ionicons name="checkmark-done-outline" size={20} color="#666" style={styles.icon} />
          <TextInput
            style={styles.inputField}
            placeholder="Xác nhận mật khẩu mới"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!show.confirm}
            placeholderTextColor="#aaa"
          />
          <TouchableOpacity onPress={() => setShow({ ...show, confirm: !show.confirm })}>
            <Ionicons name={show.confirm ? "eye-off" : "eye"} size={22} color="#333" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleChangePassword}>
          <Text style={styles.buttonText}>Cập nhật</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, justifyContent: "center" },
  overlay: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    margin: 20,
    borderRadius: 15,
    padding: 20,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 25,
    color: "#E53935",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },
  icon: { marginRight: 8 },
  inputField: { flex: 1, paddingVertical: 10 },
  button: {
    backgroundColor: "#E53935",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
