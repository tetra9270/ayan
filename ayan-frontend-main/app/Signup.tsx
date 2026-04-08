// SignupScreen.tsx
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
import { useRouter } from "expo-router";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND || "http://10.68.1.1:5000";

export default function SignupScreen({ children }: { children?: React.ReactNode }) {
    const router = useRouter();
    const [name, setName] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [aadhaar, setAadhaar] = useState<string>("");
    const [role, setRole] = useState<"user" | "owner">("user");
    const [wifiName, setWifiName] = useState<string>("");
    const [wifiPassword, setWifiPassword] = useState<string>("");

    const signup = async () => {
        if (!name || !email || !password || !aadhaar) {
            Alert.alert("Name, Email, Password & Aadhaar required");
            return;
        }
        if (role === "owner" && (!wifiName || !wifiPassword)) {
            Alert.alert("Owners must provide WiFi details");
            return;
        }

        try {
            const res = await fetch(`${BACKEND}/auth/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: name,
                    email,
                    password,
                    aadhaar,
                    role,
                    wifiName: role === 'owner' ? wifiName : null,
                    wifiPassword: role === 'owner' ? wifiPassword : null
                }),
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert("Success!", `Account Created.\nID: ${data.customId}\nPlease verify this ID.`);
                router.push('/(tabs)');
            }
            else Alert.alert(data.error || "Signup failed");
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

                <Text style={styles.title}>Initialize Node</Text>

                {/* Role Toggle */}
                <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 20 }}>
                    <TouchableOpacity
                        onPress={() => setRole("user")}
                        style={[styles.roleBtn, role === 'user' && styles.roleBtnActive]}
                    >
                        <Text style={[styles.roleText, role === 'user' && { color: '#FFF' }]}>USER</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setRole("owner")}
                        style={[styles.roleBtn, role === 'owner' && styles.roleBtnActive]}
                    >
                        <Text style={[styles.roleText, role === 'owner' && { color: '#FFF' }]}>OWNER</Text>
                    </TouchableOpacity>
                </View>

                <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor="#666"
                    value={name}
                    onChangeText={setName}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Aadhaar Number"
                    placeholderTextColor="#666"
                    value={aadhaar}
                    onChangeText={setAadhaar}
                    keyboardType="numeric"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#666"
                    value={email}
                    onChangeText={setEmail}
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

                {role === 'owner' && (
                    <>
                        <Text style={{ color: '#333', marginBottom: 5, marginLeft: 5 }}>WiFi Configuration</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="WiFi Name (SSID)"
                            placeholderTextColor="#666"
                            value={wifiName}
                            onChangeText={setWifiName}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="WiFi Password"
                            placeholderTextColor="#666"
                            value={wifiPassword}
                            onChangeText={setWifiPassword}
                        />
                    </>
                )}

                <TouchableOpacity style={styles.button} onPress={signup}>
                    <Text style={styles.buttonText}>REGISTER NODE</Text>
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
    logo: { width: 100, height: 100 },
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
    roleBtn: {
        paddingVertical: 10,
        paddingHorizontal: 30,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#007BFF',
        marginHorizontal: 10,
        backgroundColor: '#F0F0F0'
    },
    roleBtnActive: {
        backgroundColor: '#007BFF',
    },
    roleText: {
        color: '#007BFF',
        fontWeight: 'bold',
        fontSize: 16
    }
});