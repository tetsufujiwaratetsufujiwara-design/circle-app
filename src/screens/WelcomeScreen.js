import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Text style={styles.logoText}>サークル出欠管理</Text>
        <Text style={styles.subtitle}>イベントの出欠・連絡をまとめて管理</Text>
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.navigate("SignUp")}
      >
        <Text style={styles.primaryButtonText}>新規登録してはじめる</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.navigate("SignIn")}
      >
        <Text style={styles.secondaryButtonText}>すでにアカウントをお持ちの方はこちら</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  logoBox: { alignItems: "center", marginBottom: 48 },
  logoText: { fontSize: 20, fontWeight: "600" },
  subtitle: { fontSize: 13, color: "#666", marginTop: 6 },
  primaryButton: { backgroundColor: "#378ADD", borderRadius: 8, padding: 14, alignItems: "center" },
  primaryButtonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  secondaryButton: { padding: 14, alignItems: "center", marginTop: 8 },
  secondaryButtonText: { color: "#378ADD", fontSize: 13 },
});
