// LoginScreen.tsx
import React, { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Alert,
  Image,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND || "http://10.68.1.1:5000";

interface LoginScreenProps {
  onLogin: (token: string, userId: number, email: string, role: "user" | "owner", customId: string, wifiName: string) => void;
  children?: React.ReactNode;
}

export default function LoginScreen({ onLogin, children }: LoginScreenProps) {
  const [identifier, setIdentifier] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const router = useRouter();

  const saveAuth = async (t: string, id: number, email: string, role: "user" | "owner", customId: string, wifiName: string) => {
    await AsyncStorage.setItem("token", t);
    await AsyncStorage.setItem("userId", String(id));
    await AsyncStorage.setItem("email", email);
    await AsyncStorage.setItem("role", role);
    await AsyncStorage.setItem("customId", customId);
    if (wifiName) await AsyncStorage.setItem("wifiName", wifiName);
    else await AsyncStorage.removeItem("wifiName");

    onLogin(t, id, email, role, customId, wifiName || "");
  };

  const signin = async () => {
    if (!identifier || !password) {
      Alert.alert("ID/Email & password required");
      return;
    }
    try {
      const res = await fetch(`${BACKEND}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (res.ok && data.token && data.userId !== undefined) {
        await saveAuth(data.token, data.userId, identifier, data.role, data.customId, data.wifiName);
      } else Alert.alert(data.error || "Signin failed");
    } catch {
      Alert.alert("Server error");
    }
  };

  return (
    <LinearGradient
      colors={["#FFFFFF", "#F0F0F0", "#E8E8E8"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/wifi_logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Secure Login</Text>
        <Text style={styles.subtitle}>Enter the Network</Text>

        <TextInput
          style={styles.input}
          placeholder="Email or User ID"
          placeholderTextColor="#666"
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#666"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.button} onPress={signin}>
          <Text style={styles.buttonText}>CONNECT</Text>
        </TouchableOpacity>

        {children}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flexGrow: 1, justifyContent: "center", padding: 20 },
  logoContainer: { alignItems: "center", marginBottom: 20 },
  logo: { width: 120, height: 120 },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    letterSpacing: 2,
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#007BFF",
    textAlign: "center",
    marginBottom: 40,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 8,
    color: "#000",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#CCC",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  button: {
    backgroundColor: "#007BFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#007BFF",
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1
  },
  secondaryButton: { alignItems: "center", marginTop: 10 },
  secondaryButtonText: { color: "#007BFF", fontSize: 16 },
});