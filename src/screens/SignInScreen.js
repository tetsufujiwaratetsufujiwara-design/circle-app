import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { signInWithLoginId } from "../services/authService";
import { getUser } from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

export default function SignInScreen() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const setUser = useUserStore((s) => s.setUser);

  const handleSignIn = async () => {
    if (!loginId.trim() || !password.trim()) {
      Alert.alert("入力エラー", "ログインIDとパスワードを入力してください");
      return;
    }
    setLoading(true);
    try {
      const firebaseUser = await signInWithLoginId(loginId, password);
      const profile = await getUser(firebaseUser.uid);
      if (!profile) {
        Alert.alert("エラー", "アカウント情報が見つかりませんでした");
        setLoading(false);
        return;
      }
      setUser({ id: firebaseUser.uid, ...profile });
    } catch (e) {
      if (e.code === "auth/invalid-credential" || e.code === "auth/wrong-password" || e.code === "auth/user-not-found") {
        Alert.alert("エラー", "ログインIDまたはパスワードが正しくありません");
      } else {
        Alert.alert("エラー", "ログインに失敗しました。時間をおいて再度お試しください");
        console.error(e);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>ログインID</Text>
      <TextInput
        style={styles.input}
        placeholder="登録時に設定したID"
        value={loginId}
        onChangeText={setLoginId}
        autoCapitalize="none"
      />

      <Text style={styles.label}>パスワード</Text>
      <TextInput
        style={styles.input}
        placeholder="パスワード"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleSignIn} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>ログイン</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff", justifyContent: "center" },
  label: { fontSize: 12, color: "#666", marginBottom: 4, marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, fontSize: 14 },
  button: { backgroundColor: "#378ADD", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 24 },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
