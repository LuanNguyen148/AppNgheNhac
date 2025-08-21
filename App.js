import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import HomeScreen from "./screens/HomeScreen";
import PlayerScreen from "./screens/PlayerScreen";
import AddSongScreen from "./screens/AddSongScreen";
import ProfileScreen from "./screens/ProfileScreen";
import EditProfileScreen from "./screens/EditProfileScreen";
import FavoritesScreen from "./screens/FavoritesScreen";
import ChangePasswordScreen from "./screens/ChangePasswordScreen";
// 👇 import MusicProvider
import { MusicProvider } from "./MusicContext";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
function MainTabs({ role, setIsLoggedIn }) {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="musical-notes" size={20} color={color} />
          ),
        }}
      />
      {role === "admin" && (
        <Tab.Screen
          name="AddSong"
          component={AddSongScreen}
          options={{
            tabBarIcon: ({ color }) => (
              <Ionicons name="add-circle" size={20} color={color} />
            ),
          }}
        />
      )}
      <Tab.Screen
        name="Profile"
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="person" size={20} color={color} />
          ),
        }}
      >
        {(props) => (
          <ProfileScreen {...props} setIsLoggedIn={setIsLoggedIn} />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}


export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState("user");

  useEffect(() => {
    async function checkLogin() {
      const token = await AsyncStorage.getItem("token");
      const role = await AsyncStorage.getItem("role");
      if (token) {
        setIsLoggedIn(true);
        setRole(role || "user");
      }
    }
    checkLogin();
  }, []);

  return (
    <MusicProvider> {/* ✅ Bọc toàn app để context hoạt động */}
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isLoggedIn ? (
            <>
              <Stack.Screen name="Login">
                {(props) => (
                  <LoginScreen
                    {...props}
                    setIsLoggedIn={setIsLoggedIn}
                    setRole={setRole}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="Register">
                {(props) => (
                  <RegisterScreen {...props} setIsLoggedIn={setIsLoggedIn} />
                )}
              </Stack.Screen>
            </>
          ) : (
            <>
              <Stack.Screen name="Main">
                {(props) => (
                  <MainTabs
                    {...props}
                    role={role}
                    setIsLoggedIn={setIsLoggedIn}
                  />
                )}
              </Stack.Screen>

              {/* Player screen */}
              <Stack.Screen name="Player" component={PlayerScreen} />

              {/* 👇 Các màn phụ */}
              <Stack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{ headerShown: true, title: "Chỉnh sửa thông tin" }}
              />
              <Stack.Screen
  name="ChangePassword"
  component={ChangePasswordScreen}
  options={{ headerShown: true, title: "Đổi mật khẩu" }}
/>
              <Stack.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{ headerShown: true, title: "Bài hát yêu thích" }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </MusicProvider>
  );
}
