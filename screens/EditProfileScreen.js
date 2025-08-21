import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Picker } from "@react-native-picker/picker";

export default function EditProfileScreen({ navigation }) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("Khác");
  const [avatar, setAvatar] = useState(null);

  useEffect(() => {
    async function loadUser() {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch("http://10.0.0.33:5000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setName(data.name || "");
      setGender(data.gender || "Khác");

      // Lấy avatar trong AsyncStorage trước
      const localAvatar = await AsyncStorage.getItem("avatarUri");
      setAvatar(localAvatar || data.avatar || null);
    }
    loadUser();
  }, []);

  // 📌 Chọn ảnh từ thư viện
  async function pickImage() {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  }

  async function updateProfile() {
    try {
      const token = await AsyncStorage.getItem("token");

      // Gửi name + gender lên server
      const res = await fetch("http://10.0.0.33:5000/api/user/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, gender }),
      });

      const data = await res.json();
      if (res.ok) {
        // ✅ Lưu avatar local
        if (avatar) {
          await AsyncStorage.setItem("avatarUri", avatar);
        }

        Alert.alert("✅ Thành công", "Cập nhật thông tin thành công");
        navigation.goBack();
      } else {
        Alert.alert("❌ Lỗi", data.msg || "Không thể cập nhật");
      }
    } catch (err) {
      Alert.alert("❌ Lỗi", err.message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>✏️ Chỉnh sửa thông tin</Text>

      {/* Avatar */}
      <TouchableOpacity onPress={pickImage}>
        <Image
          source={{
            uri: avatar || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
          }}
          style={styles.avatar}
        />
        <Text style={styles.changeAvatar}>Đổi ảnh đại diện</Text>
      </TouchableOpacity>

      {/* Tên */}
      <TextInput
        style={styles.input}
        placeholder="Tên"
        value={name}
        onChangeText={setName}
      />

      {/* Giới tính */}
      <Picker
        selectedValue={gender}
        style={styles.picker}
        onValueChange={(itemValue) => setGender(itemValue)}
      >
        <Picker.Item label="Nam" value="Nam" />
        <Picker.Item label="Nữ" value="Nữ" />
        <Picker.Item label="Khác" value="Khác" />
      </Picker>

      <Button title="Cập nhật" onPress={updateProfile} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
  },
  picker: {
    borderWidth: 1,
    borderColor: "#ccc",
    marginVertical: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignSelf: "center",
  },
  changeAvatar: {
    textAlign: "center",
    color: "#1DB954",
    marginTop: 5,
  },
});
