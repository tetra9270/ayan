import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { WebView } from "react-native-webview";
import { SafeAreaView } from "react-native-safe-area-context";

import LoginScreen from "../Login";
import SignupScreen from "../Signup";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND || "http://10.68.1.1:5000";
const DEVICES_API = `${BACKEND}/devices`;
const RAZORPAY_KEY_ID = "rzp_test_RMKTJpEAdp00F2";

interface Device {
  mac: string;
  name: string;
  ip: string;
  type: string;
  connected_minutes: number;
}

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<"user" | "owner" | null>(null);
  const [customId, setCustomId] = useState<string | null>(null);
  const [wifiName, setWifiName] = useState<string | null>(null);

  const [wallet, setWallet] = useState<number>(0);
  const [amount, setAmount] = useState<string>("100");
  const [loading, setLoading] = useState<boolean>(false);
  const [webviewHtml, setWebviewHtml] = useState<string | null>(null);
  const [showWallet, setShowWallet] = useState<boolean>(false);

  const [devices, setDevices] = useState<Device[]>([]);
  const [loadingDevices, setLoadingDevices] = useState<boolean>(true);

  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  // Load saved auth
  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem("token");
      const id = await AsyncStorage.getItem("userId");
      const e = await AsyncStorage.getItem("email");
      const r = await AsyncStorage.getItem("role") as "user" | "owner" | null;
      const cId = await AsyncStorage.getItem("customId");
      const wName = await AsyncStorage.getItem("wifiName");
      if (t) setToken(t);
      if (id) setUserId(id);
      if (e) setEmail(e);
      if (r) setRole(r);
      if (cId) setCustomId(cId);
      if (wName) setWifiName(wName);
    })();
  }, []);

  // Fetch wallet when token changes
  // useEffect(() => {
  //   if (token) {
  //     fetchWallet();
  //   } else {
  //     (async () => {
  //       await AsyncStorage.multiRemove(["token", "userId", "email"]);
  //       setUserId(null);
  //       setEmail(null);
  //       setWallet(0);
  //       setDevices([]);
  //       setShowWallet(false);
  //     })();
  //   }
  // }, [token]);

  useEffect(() => {
    if (token) {
      fetchWallet();
    } else {
      // Auto logout cleanup when token is missing
      (async () => {
        await AsyncStorage.multiRemove(["token", "userId", "email", "role", "customId", "wifiName"]);
        setUserId(null);
        setEmail(null);
        setRole(null);
        setCustomId(null);
        setWifiName(null);
        setWallet(0);
        setDevices([]);
        setShowWallet(false);
      })();
    }
  }, [token]);

  // Fetch devices
  useEffect(() => {
    if (token) {
      setLoadingDevices(true);
      fetch(DEVICES_API, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((json) => {
          setDevices(json.devices || []);
          setLoadingDevices(false);
        })
        .catch((err) => {
          console.error("Fetch devices error:", err);
          setLoadingDevices(false);
        });
    }
  }, [token]);

  // Save auth from Login
  const handleLogin = (t: string, id: number, e: string, r: "user" | "owner", cId: string, wName: string) => {
    setToken(t);
    setUserId(String(id));
    setEmail(e);
    setRole(r);
    setCustomId(cId);
    setWifiName(wName);
  };

  // Fetch wallet
  const fetchWallet = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${BACKEND}/wallet`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data: { wallet?: number } = await res.json();
      setWallet(parseFloat(((data.wallet as number) || 0).toFixed(2)));
    } catch {
      setWallet(0);
    }
  };

  // Razorpay Checkout
  const createOrderAndOpenCheckout = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Enter valid amount");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: Number(amount) }),
      });
      const order = await res.json();
      if (!res.ok || !order.id) {
        Alert.alert("Order creation failed");
        setLoading(false);
        return;
      }

      const html = `
      <!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body>
      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
      <script>
      const options = {
        "key": "${RAZORPAY_KEY_ID}",
        "amount": ${order.amount},
        "currency": "${order.currency || "INR"}",
        "name": "Demo Wallet",
        "description": "Add Money",
        "order_id": "${order.id}",
        "prefill": { "name": "Test User", "email": "${email}", "contact": "9999999999" },
        "theme": { "color": "#F37254" },
        "handler": function (response){ window.ReactNativeWebView.postMessage(JSON.stringify(response)); }
      };
      var rzp = new Razorpay(options);
      rzp.on('payment.failed', function(resp){ window.ReactNativeWebView.postMessage(JSON.stringify({ error:true, resp })); });
      rzp.open();
      </script>
      </body></html>
      `;
      setWebviewHtml(html);
    } catch {
      Alert.alert("Order create error");
    }
    setLoading(false);
  };

  const onWebViewMessage = async (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.error) {
        Alert.alert("Payment Failed");
        setWebviewHtml(null);
        return;
      }
      setLoading(true);
      const verifyRes = await fetch(`${BACKEND}/verify-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          razorpay_payment_id: data.razorpay_payment_id,
          razorpay_order_id: data.razorpay_order_id,
          razorpay_signature: data.razorpay_signature,
        }),
      });
      const verified: { ok?: boolean; amountCredited?: number } =
        await verifyRes.json();
      if (verified && verified.ok) {
        Alert.alert(`Wallet credited: ₹${verified.amountCredited}`);
        setWebviewHtml(null);
        fetchWallet();
      } else {
        Alert.alert("Verification failed");
        setWebviewHtml(null);
      }
    } catch {
      Alert.alert("Error during verification");
      setWebviewHtml(null);
    }
    setLoading(false);
  };

  // Deduct wallet
  const deductWallet = async (amountToDeduct: number) => {
    const amountSafe = parseFloat(Number(amountToDeduct).toFixed(2));
    try {
      const res = await fetch(`${BACKEND}/wallet/deduct`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: amountSafe }),
      });
      const data: { ok?: boolean; newBalance?: number; error?: string } =
        await res.json();
      if (res.ok && data.ok && data.newBalance !== undefined) {
        const newBalance = parseFloat(Number(data.newBalance).toFixed(2));
        setWallet(newBalance);
        Alert.alert(`₹${amountSafe} deducted. New balance: ₹${newBalance}`);
      } else {
        Alert.alert(data.error || "Deduction failed");
      }
    } catch (err) {
      console.error("deductWallet error:", err);
      Alert.alert("Server error during deduction");
    }
  };

  const handleDeviceBilling = (minutes: number) => {
    const cost = parseFloat((minutes * 1).toFixed(2));
    deductWallet(cost);
  };

  // ------------------- AUTH FLOW -------------------
  if (!token) {
    return authMode === "login" ? (
      <LoginScreen
        onLogin={handleLogin}
      // button to go to signup
      >
        <TouchableOpacity onPress={() => setAuthMode("signup")}>
          <Text style={{ color: "blue", textAlign: "center", marginTop: 10 }}>
            Don't have an account? Sign
          </Text>
        </TouchableOpacity>
      </LoginScreen>
    ) : (
      <SignupScreen>
        <TouchableOpacity onPress={() => setAuthMode("login")}>
          <Text style={{ color: "blue", textAlign: "center", marginTop: 10 }}>
            Already have an account? Login
          </Text>
        </TouchableOpacity>
      </SignupScreen>
    );
  }

  // ------------------- PAYMENT WEBVIEW -------------------
  if (webviewHtml) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <WebView
          originWhitelist={["*"]}
          source={{ html: webviewHtml }}
          onMessage={onWebViewMessage}
          startInLoadingState
        />
      </SafeAreaView>
    );
  }

  // ------------------- MAIN APP -------------------
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <StatusBar barStyle="dark-content" />
      <View
        style={{
          padding: 12,
          backgroundColor: "#F8F9FA",
          borderBottomWidth: 1,
          borderBottomColor: "#E9ECEF",
          elevation: 2
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#333' }}>
            ID: {customId || "N/A"}
          </Text>
          {wifiName && (
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#007BFF' }}>
              WiFi: {wifiName}
            </Text>
          )}
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <TouchableOpacity onPress={() => setShowWallet((prev) => !prev)}>
            <Text style={{ fontSize: 18, color: "#007BFF", fontWeight: '600' }}>Wallet</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowWallet(false)}>
            <Text style={{ fontSize: 18, color: '#333' }}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={async () => {
              await AsyncStorage.multiRemove(["token", "userId", "email", "role", "customId", "wifiName"]);
              setToken(null);
              setUserId(null);
              setRole(null);
              setCustomId(null);
              setWifiName(null);
              setWallet(0);
              setShowWallet(false);
            }}
          >
            <Text style={{ fontSize: 18, color: "red" }}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showWallet ? (
        <View style={{ padding: 12 }}>
          <Text style={{ fontSize: 20, marginBottom: 10, color: '#333' }}>
            Wallet Balance: ₹{wallet}
          </Text>
          <TextInput
            placeholder="Enter amount (INR)"
            placeholderTextColor="#666"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            style={{ borderWidth: 1, borderColor: '#CCC', padding: 10, marginBottom: 10, borderRadius: 8, color: '#000' }}
          />
          {loading ? (
            <ActivityIndicator color="#007BFF" />
          ) : (
            <>
              <Button
                title="Add Money (Checkout)"
                onPress={createOrderAndOpenCheckout}
                color="#007BFF"
              />
              <View style={{ height: 10 }} />
              <Button title="Refresh Balance" onPress={fetchWallet} color="#28A745" />
            </>
          )}
        </View>
      ) : loadingDevices ? (
        <View style={{ alignItems: "center", marginTop: 20 }}>
          <ActivityIndicator size="large" color="blue" />
          <Text>Loading devices...</Text>
        </View>
      ) : devices.length === 0 ? (
        <Text style={{ padding: 12 }}>No devices found</Text>
      ) : (
        <FlatList
          contentContainerStyle={{ padding: 12 }}
          data={devices}
          keyExtractor={(item) => item.mac}
          renderItem={({ item }) => {
            const minutes = item.connected_minutes || 0;
            const cost = parseFloat((minutes * 1).toFixed(2));
            return (
              <View style={styles.card}>
                <Text style={styles.name}>{item.name}</Text>

                {/* Show details based on role */}
                {role === 'owner' && (
                  <>
                    <Text style={styles.info}>IP: {item.ip}</Text>
                    <Text style={styles.info}>MAC: {item.mac}</Text>
                    <Text style={styles.info}>Type: {item.type}</Text>
                  </>
                )}

                <Text style={styles.info}>Connected: {minutes} min</Text>
                <Text style={styles.bill}>Bill: ₹{cost} (1 ₹/min)</Text>
                <Button
                  title={`Pay ₹${cost}`}
                  onPress={() => handleDeviceBilling(minutes)}
                  color="#007BFF"
                />
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  name: { fontSize: 18, fontWeight: "bold", marginBottom: 5, color: "#333" },
  info: { fontSize: 14, color: "#555", marginBottom: 2 },
  bill: { fontSize: 16, fontWeight: "bold", marginTop: 5, color: "#28A745", marginBottom: 10 },
});
