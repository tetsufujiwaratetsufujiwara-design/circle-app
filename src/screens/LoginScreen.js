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
import { signInAnonymously } from "firebase/auth";
import { auth } from "../config/firebaseConfig";
import { findCircleByInviteCode, createUser } from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

export default function LoginScreen() {
  const [inviteCode, setInviteCode] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const setUser = useUserStore((s) => s.setUser);

  const handleJoin = async () => {
    if (!inviteCode.trim() || !name.trim()) {
      Alert.alert("入力エラー", "招待コードと名前を入力してください");
      return;
    }
    setLoading(true);
    try {
      // 1. 招待コードが有効かFirestoreで確認
      const circle = await findCircleByInviteCode(inviteCode.trim());
      if (!circle) {
        Alert.alert("エラー", "招待コードが見つかりません");
        setLoading(false);
        return;
      }

      // 2. Firebase Authで匿名ログイン（デバイスに紐づくID発行）
      const credential = await signInAnonymously(auth);
      const userId = credential.user.uid;

      // 3. usersコレクションにプロフィールを作成（初期ロールはmember）
      // 管理者への昇格はメンバー管理画面から行う運用とする
      await createUser(userId, { name: name.trim(), circleId: circle.id, role: "member" });

      setUser({ id: userId, name: name.trim(), circleId: circle.id, role: "member" });
    } catch (e) {
      Alert.alert("エラー", "参加に失敗しました。時間をおいて再度お試しください");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Text style={styles.logoText}>サークル出欠管理</Text>
        <Text style={styles.subtitle}>招待コードでサインアップ</Text>
      </View>

      <Text style={styles.label}>招待コード</Text>
      <TextInput
        style={styles.input}
        placeholder="例：ABCD1234"
        value={inviteCode}
        onChangeText={setInviteCode}
        autoCapitalize="characters"
      />

      <Text style={styles.label}>名前</Text>
      <TextInput
        style={styles.input}
        placeholder="山田太郎"
        value={name}
        onChangeText={setName}
      />

      <TouchableOpacity style={styles.button} onPress={handleJoin} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>サークルに参加する</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.hint}>招待コードは管理者から共有されます</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  logoBox: { alignItems: "center", marginBottom: 32 },
  logoText: { fontSize: 20, fontWeight: "600" },
  subtitle: { fontSize: 13, color: "#666", marginTop: 4 },
  label: { fontSize: 12, color: "#666", marginBottom: 4, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  button: {
    backgroundColor: "#378ADD",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 24,
  },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  hint: { fontSize: 12, color: "#999", textAlign: "center", marginTop: 16 },
});
