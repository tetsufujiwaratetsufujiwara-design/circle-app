import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../config/firebaseConfig";
import useUserStore from "../store/useUserStore";

export default function ProfileScreen({ navigation }) {
  const user = useUserStore((s) => s.user);
  const clearUser = useUserStore((s) => s.clearUser);

  const handleLogout = async () => {
    await signOut(auth);
    clearUser();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[1] || "?"}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.role}>{user?.role === "admin" ? "管理者" : "メンバー"}</Text>
      </View>

      {user?.role === "admin" && (
        <TouchableOpacity
          style={styles.row}
          onPress={() => navigation.navigate("MemberManagement")}
        >
          <Text style={styles.rowText}>メンバー管理</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.row} onPress={handleLogout}>
        <Text style={[styles.rowText, { color: "#A32D2D" }]}>ログアウト</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { alignItems: "center", paddingVertical: 24, borderBottomWidth: 0.5, borderBottomColor: "#eee" },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: "#ffb6c1", alignItems: "center", justifyContent: "center", marginBottom: 8 },
  avatarText: { fontSize: 20, fontWeight: "600", color: "#000000" },
  name: { fontSize: 15, fontWeight: "600" },
  role: { fontSize: 12, color: "#666", marginTop: 2 },
  row: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: "#eee" },
  rowText: { fontSize: 14 },
});
