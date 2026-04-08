import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  GestureResponderEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

// ✅ Props Type Define
interface HeaderProps {
  title?: string;
  onMenuPress?: (event: GestureResponderEvent) => void;
  onNotificationPress?: (event: GestureResponderEvent) => void;
}

const Header: React.FC<HeaderProps> = ({
  title = "EduLearn",
  onMenuPress,
  onNotificationPress,
}) => {
  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <View style={styles.headerContainer}>
        {/* Menu Icon */}
        <TouchableOpacity onPress={onMenuPress} style={styles.iconBtn}>
          <Ionicons name="menu" size={28} color="#1E90FF" />
        </TouchableOpacity>

        {/* Title */}
        <Text style={styles.headerText}>{title}</Text>

        {/* Notification Icon */}
        <TouchableOpacity onPress={onNotificationPress} style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={26} color="#1E90FF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Header;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#fff",
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E90FF", // Blue
  },
  iconBtn: {
    padding: 5,
  },
});
