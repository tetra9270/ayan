import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, StatusBar } from "react-native";

// Apna backend IP
const BACKEND = "http://192.168.0.164:5000/devices";

export default function App() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(BACKEND)
      .then(res => res.json())
      .then(json => {
        setDevices(json.devices || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#00F3FF" />
        <Text style={{ color: '#00F3FF', marginTop: 10 }}>Scanning Network...</Text>
      </View>
    );
  }

  if (devices.length === 0) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="light-content" />
        <Text style={{ color: '#A0D9FF' }}>No devices detected on network</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={devices}
        keyExtractor={(item) => item.mac}
        renderItem={({ item }) => {
          const minutes = item.connected_minutes || 0;
          const cost = minutes * 5; // 5 rupees per minute

          return (
            <View style={styles.card}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.info}>IP: {item.ip}</Text>
              <Text style={styles.info}>MAC: {item.mac}</Text>
              <Text style={styles.info}>Type: {item.type}</Text>
              <Text style={styles.info}>
                Connected: {minutes} min
              </Text>
              <Text style={styles.bill}>
                Bill: ₹{cost} (5 ₹/min)
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#050A1F", padding: 10 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#050A1F" },
  card: {
    backgroundColor: "rgba(0, 10, 20, 0.8)",
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#007BFF",
    shadowColor: "#00F3FF",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  name: { fontSize: 18, fontWeight: "bold", marginBottom: 5, color: "#00F3FF", textShadowColor: "rgba(0, 243, 255, 0.3)", textShadowRadius: 5 },
  info: { fontSize: 14, color: "#A0D9FF", marginBottom: 2 },
  bill: { fontSize: 16, fontWeight: "bold", marginTop: 5, color: "#00FF88", textShadowColor: "rgba(0, 255, 136, 0.3)", textShadowRadius: 5 },
});
