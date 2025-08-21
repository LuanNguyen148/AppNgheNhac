import React, { useContext, useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import Slider from "@react-native-community/slider";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { MusicContext } from "../MusicContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width } = Dimensions.get("window");

export default function PlayerScreen({ navigation }) {
  const {
    currentSong,
    isPlaying,
    position,
    duration,
    togglePlayPause,
    seekTo,
    handleNext,
    handlePrev,
    shuffle,
    setShuffle,
    repeatMode,
    setRepeatMode,
  } = useContext(MusicContext);

  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    async function fetchFavorites() {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const res = await fetch("http://10.0.0.33:5000/api/user/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setFavorites(data.map((s) => s._id));
    }
    fetchFavorites();
  }, []);

  async function toggleFavorite(songId) {
    const token = await AsyncStorage.getItem("token");
    const res = await fetch(`http://10.0.0.33:5000/api/user/favorite/${songId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setFavorites(data.map((s) => s._id));
  }

  const spinValue = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 10000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinValue.stopAnimation();
    }
  }, [isPlaying]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  function formatTime(ms) {
    const totalSec = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSec / 60);
    const seconds = totalSec % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  }

  function toggleRepeatMode() {
    if (repeatMode === "off") setRepeatMode("all");
    else if (repeatMode === "all") setRepeatMode("one");
    else setRepeatMode("off");
  }

  if (!currentSong) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <Text style={{ fontSize: 18, color: "#fff" }}>Chưa chọn bài hát nào</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Background blur */}
      <Image
        source={{ uri: currentSong.cover }}
        style={StyleSheet.absoluteFillObject}
        blurRadius={20}
      />
      <BlurView intensity={60} style={StyleSheet.absoluteFill} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => toggleFavorite(currentSong._id)}>
            <Ionicons
              name={favorites.includes(currentSong._id) ? "heart" : "heart-outline"}
              size={28}
              color="red"
            />
          </TouchableOpacity>
        </View>

        {/* Disc */}
        <Animated.Image
          source={{ uri: currentSong.cover }}
          style={[styles.disc, { transform: [{ rotate: spin }] }]}
        />

        {/* Title */}
        <Text style={styles.title}>{currentSong.title}</Text>
        <Text style={styles.artist}>{currentSong.artist}</Text>

        {/* Slider */}
        <Slider
          style={{ width: "90%" }}
          minimumValue={0}
          maximumValue={duration}
          value={position}
          minimumTrackTintColor="#1DB954"
          maximumTrackTintColor="#ccc"
          thumbTintColor="#1DB954"
          onSlidingComplete={seekTo}
        />
        <View style={styles.timeRow}>
          <Text style={styles.time}>{formatTime(position)}</Text>
          <Text style={styles.time}>{formatTime(duration)}</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={() => setShuffle(!shuffle)}>
            <Ionicons
              name="shuffle"
              size={28}
              color={shuffle ? "#1DB954" : "#fff"}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={handlePrev}>
            <Ionicons name="play-skip-back" size={36} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={togglePlayPause}>
            <Ionicons
              name={isPlaying ? "pause-circle" : "play-circle"}
              size={90}
              color="#1DB954"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleNext}>
            <Ionicons name="play-skip-forward" size={36} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleRepeatMode}>
            {repeatMode === "off" && (
              <Ionicons name="repeat" size={28} color="#fff" />
            )}
            {repeatMode === "all" && (
              <Ionicons name="repeat" size={28} color="#1DB954" />
            )}
            {repeatMode === "one" && (
              <Ionicons name="repeat-one" size={28} color="#1DB954" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
   
  },
  header: {
    position: "absolute",
    top: 40,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  disc: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    marginTop: 120,
    marginBottom: 40,
  },
  title: { fontSize: 22, fontWeight: "bold", color: "#fff" },
  artist: { fontSize: 16, color: "#eee", marginBottom: 30 },
  timeRow: {
    width: "90%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  time: { fontSize: 12, color: "#fff" },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "90%",
 // 👈 nâng cao khoảng cách
  },
});
