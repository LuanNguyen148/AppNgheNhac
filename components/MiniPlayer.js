import React, { useContext } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { MusicContext } from "../MusicContext";

export default function MiniPlayer({ navigation }) {
  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    duration,
    handleNext,
    handlePrev,
    seekTo,
    position, // ✅ lấy trực tiếp từ context
  } = useContext(MusicContext);

  if (!currentSong) return null;

  const positionUI = position; // ✅ dùng trực tiếp

  function formatTime(ms) {
    if (!ms || isNaN(ms)) return "0:00";
    const totalSec = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSec / 60);
    const seconds = totalSec % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  }

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.9}
      onPress={() => navigation.navigate("Player")}
    >
      {/* Ảnh bìa */}
      <Image source={{ uri: currentSong.cover }} style={styles.cover} />

      {/* Thông tin + progress */}
      <View style={{ flex: 1, marginHorizontal: 10 }}>
        <Text numberOfLines={1} style={styles.title}>
          {currentSong.title}
        </Text>
        <Text numberOfLines={1} style={styles.artist}>
          {currentSong.artist}
        </Text>

        <Slider
          style={{ width: "100%", height: 20 }}
          minimumValue={0}
          maximumValue={duration}
          value={positionUI}
          minimumTrackTintColor="#1DB954"
          maximumTrackTintColor="#ccc"
          thumbTintColor="#1DB954"
          onSlidingComplete={seekTo}
        />

        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(positionUI)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity onPress={handlePrev}>
          <Ionicons name="play-skip-back" size={28} color="#1DB954" />
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlayPause}>
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={32}
            color="#1DB954"
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleNext}>
          <Ionicons name="play-skip-forward" size={28} color="#1DB954" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 3,
    borderTopWidth: 1,
    borderColor: "#ddd",
  },
  cover: { width: 50, height: 50, borderRadius: 5 },
  title: { fontSize: 14, fontWeight: "bold" },
  artist: { fontSize: 12, color: "#555" },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: 120,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeText: { fontSize: 10, color: "#555" },
});
