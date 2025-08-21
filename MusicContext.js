import React, { createContext, useState, useEffect, useRef } from "react";
import { Audio } from "expo-av";
import { Alert } from "react-native";

export const MusicContext = createContext();

export function MusicProvider({ children }) {
  const [sound, setSound] = useState(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [songs, setSongs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const positionRef = useRef(0); // ✅ lưu vị trí bằng ref
  const [position, setPosition] = useState(0); // state chỉ để UI đọc
  const [duration, setDuration] = useState(0);

  const [repeatMode, setRepeatMode] = useState("off");
  const [shuffle, setShuffle] = useState(false);

  // Load và phát nhạc
  async function loadAndPlay(song, index, songList) {
    try {
      if (sound) {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          await sound.stopAsync();
          await sound.unloadAsync();
        }
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: song.audio },
        { shouldPlay: true }
      );

      setSound(newSound);
      setCurrentSong(song);
      setCurrentIndex(index);
      if (songList.length) setSongs(songList);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) {
          positionRef.current = status.positionMillis; // ✅ chỉ cập nhật ref
          setDuration(status.durationMillis || 0);
          setIsPlaying(status.isPlaying);

          if (status.didJustFinish) {
            handleSongEnd();
          }
        }
      });
    } catch (error) {
      console.error("❌ Lỗi phát nhạc:", error);
      Alert.alert("Lỗi phát nhạc", error.message);
    }
  }

  function playSong(song, index = 0, songList = songs) {
    loadAndPlay(song, index, songList);
  }

  async function togglePlayPause() {
    if (!sound) return;
    const status = await sound.getStatusAsync();
    if (!status.isLoaded) return;

    if (status.isPlaying) {
      await sound.pauseAsync();
    } else {
      await sound.playAsync();
    }
  }

  async function seekTo(value) {
    if (!sound) return;
    const status = await sound.getStatusAsync();
    if (status.isLoaded) {
      await sound.setPositionAsync(value);
      positionRef.current = value; // cập nhật luôn ref
      setPosition(value); // cập nhật ngay UI
    }
  }

  function handleSongEnd() {
    if (!songs.length) return;

    if (repeatMode === "one") {
      loadAndPlay(currentSong, currentIndex, songs);
      return;
    }

    if (shuffle) {
      const nextIndex = Math.floor(Math.random() * songs.length);
      loadAndPlay(songs[nextIndex], nextIndex, songs);
      return;
    }

    const nextIndex = currentIndex + 1;
    if (nextIndex < songs.length) {
      loadAndPlay(songs[nextIndex], nextIndex, songs);
    } else {
      if (repeatMode === "all") {
        loadAndPlay(songs[0], 0, songs);
      } else {
        setIsPlaying(false);
      }
    }
  }

  function handleNext() {
    if (!songs.length) return;
    if (shuffle) {
      const nextIndex = Math.floor(Math.random() * songs.length);
      loadAndPlay(songs[nextIndex], nextIndex, songs);
    } else {
      const nextIndex = (currentIndex + 1) % songs.length;
      loadAndPlay(songs[nextIndex], nextIndex, songs);
    }
  }

  function handlePrev() {
    if (!songs.length) return;
    const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
    loadAndPlay(songs[prevIndex], prevIndex, songs);
  }

  // 👉 Reset player khi logout
  function resetPlayer() {
    if (sound) {
      sound.stopAsync();
      sound.unloadAsync();
    }
    setSound(null);
    setCurrentSong(null);
    setCurrentIndex(-1);
    setIsPlaying(false);
    positionRef.current = 0;
    setPosition(0);
    setDuration(0);
  }

  // Cleanup
  useEffect(() => {
    return sound
      ? () => {
          sound.stopAsync();
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  // ✅ Interval nhẹ để update UI từ ref (mượt hơn)
  useEffect(() => {
    const interval = setInterval(() => {
      setPosition(positionRef.current);
    }, 500); // update mỗi 0.5s (có thể chỉnh 200ms nếu muốn mượt hơn)
    return () => clearInterval(interval);
  }, []);

  return (
    <MusicContext.Provider
      value={{
        currentSong,
        songs,
        currentIndex,
        isPlaying,
        position,
        duration,
        repeatMode,
        shuffle,
        playSong,
        togglePlayPause,
        seekTo,
        handleNext,
        handlePrev,
        setRepeatMode,
        setShuffle,
        resetPlayer,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}
