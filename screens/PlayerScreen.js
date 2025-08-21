import React, { useContext, useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
} from "react-native";
import Slider from "@react-native-community/slider";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { MusicContext } from "../MusicContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TabView, SceneMap } from "react-native-tab-view";

// ✅ import từ reanimated
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");

export default function PlayerScreen({ navigation }) {
  const {
    currentSong,
    isPlaying,
    duration,
    position,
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
  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: "player", title: "Trình phát" },
    { key: "info", title: "Thông tin" },
    { key: "lyrics", title: "Lời bài hát" },
  ]);

  /** ============= Favorites ============= */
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

  /** ============= Disc xoay bằng Reanimated ============= */
  const spin = useSharedValue(0);

  useEffect(() => {
    if (isPlaying) {
      spin.value = withRepeat(
        withTiming(360, { duration: 10000, easing: Easing.linear }),
        -1, // -1 = vô hạn
        false
      );
    } else {
      spin.value = 0;
    }
  }, [isPlaying]);

  const discStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${spin.value}deg` }],
    };
  });

  /** ============= Utils ============= */
  function handleSeek(value) {
    seekTo(value);
  }

  function formatTime(ms) {
    if (!ms || isNaN(ms)) return "0:00";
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

  /** ============= TAB SCENES ============= */
  const PlayerTab = () =>
    !currentSong ? (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <Text style={{ fontSize: 18, color: "#fff" }}>Chưa chọn bài hát nào</Text>
      </View>
    ) : (
      <View style={styles.tabContainer}>
        {/* Disc + Background */}
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          <Animated.View style={styles.bgCircle} />
          <Animated.Image
            source={{ uri: currentSong.cover }}
            style={[styles.disc, discStyle]} // ✅ disc xoay bằng reanimated
          />
        </View>

        {/* Title */}
        <Text style={styles.title}>{currentSong.title}</Text>
        <Text style={styles.artist}>{currentSong.artist}</Text>

        {/* Slider */}
       <Slider
  style={{ width: "90%" }}
  minimumValue={0}
  maximumValue={duration}
  value={position}   // ✅ position sync từ ref, update định kỳ
  minimumTrackTintColor="#1DB954"
  maximumTrackTintColor="#ccc"
  thumbTintColor="#1DB954"
  onSlidingComplete={handleSeek}
/>

      <View style={styles.timeRow}>
  <Text style={styles.time}>{formatTime(position)}</Text>
  <Text style={styles.time}>{formatTime(duration)}</Text>
</View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={() => setShuffle(!shuffle)}>
            <Ionicons name="shuffle" size={28} color={shuffle ? "#1DB954" : "#fff"} />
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
            {repeatMode === "off" && <Ionicons name="repeat" size={28} color="#fff" />}
            {repeatMode === "all" && <Ionicons name="repeat" size={28} color="#1DB954" />}
            {repeatMode === "one" && <Ionicons name="repeat-one" size={28} color="#1DB954" />}
          </TouchableOpacity>
        </View>
      </View>
    );

  const InfoTab = () =>
    currentSong ? (
      <ScrollView style={{ flex: 1, padding: 20 }}>
        <View style={{ flexDirection: "row", marginBottom: 20 }}>
          <Image
            source={{ uri: currentSong.cover }}
            style={{ width: 100, height: 100, borderRadius: 8 }}
          />
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.title}>{currentSong.title}</Text>
            <Text style={styles.artist}>{currentSong.artist}</Text>
            <Text style={styles.subText}>Album: Demo Album</Text>
            <Text style={styles.subText}>Thể loại: V-Pop</Text>
            <Text style={styles.subText}>Phát hành: 2023</Text>
          </View>
        </View>
      </ScrollView>
    ) : null;

  const LyricsTab = () =>
    currentSong ? (
      <ScrollView style={{ flex: 1, padding: 20 }}>
        {["Eh eh eh", "Em đang nơi nào", "Can you feel me", "Liệu rằng chia tay trong em", "Có quên được câu ca"].map(
          (line, i) => (
            <Text key={i} style={styles.lyricLine}>
              {line}
            </Text>
          )
        )}
      </ScrollView>
    ) : null;

  const renderScene = SceneMap({
    player: PlayerTab,
    info: InfoTab,
    lyrics: LyricsTab,
  });

  return (
    <View style={{ flex: 1 }}>
      {currentSong && (
        <>
          <Image
            source={{ uri: currentSong.cover }}
            style={StyleSheet.absoluteFillObject}
            blurRadius={20}
          />
          <BlurView intensity={60} style={StyleSheet.absoluteFill} />
        </>
      )}

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-down" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.tabTitle}>
          {currentSong ? routes[index].title : "Chưa chọn"}
        </Text>

        {currentSong && (
          <TouchableOpacity onPress={() => toggleFavorite(currentSong._id)}>
            <Ionicons
              name={favorites.includes(currentSong._id) ? "heart" : "heart-outline"}
              size={24}
              color="red"
            />
          </TouchableOpacity>
        )}
      </View>

      {currentSong ? (
        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          onIndexChange={setIndex}
          initialLayout={{ width }}
          renderTabBar={() => null}
        />
      ) : (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ fontSize: 18, color: "#fff" }}>Chưa chọn bài hát nào</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 15,
  },
  tabTitle: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  tabContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  bgCircle: {
    position: "absolute",
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: width * 0.45,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.15)",
  },
  disc: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
  },
  title: { fontSize: 20, fontWeight: "bold", color: "#fff", marginTop: 20 },
  artist: { fontSize: 16, color: "#eee", marginBottom: 20 },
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
    marginTop: 20,
  },
  subText: { fontSize: 12, color: "#ccc" },
  lyricLine: { fontSize: 16, color: "#fff", marginVertical: 4, textAlign: "center" },
});
