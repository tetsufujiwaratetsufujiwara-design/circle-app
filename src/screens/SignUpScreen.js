import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { signUpWithLoginId } from "../services/authService";
import { findCircleByInviteCode, createUser, createCircle } from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

export default function SignUpScreen() {
  const [mode, setMode] = useState("join"); // "join" | "create"
  const [name, setName] = useState("");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [circleName, setCircleName] = useState("");
  const [loading, setLoading] = useState(false);
  const setUser = useUserStore((s) => s.setUser);

  const handleSubmit = async () => {
    if (!name.trim() || !loginId.trim() || !password.trim()) {
      Alert.alert("入力エラー", "お名前・ログインID・パスワードは必須です");
      return;
    }
    if (password.length < 6) {
      Alert.alert("入力エラー", "パスワードは6文字以上で設定してください");
      return;
    }
    if (mode === "join" && !inviteCode.trim()) {
      Alert.alert("入力エラー", "招待コードを入力してください");
      return;
    }
    if (mode === "create" && !circleName.trim()) {
      Alert.alert("入力エラー", "サークル名を入力してください");
      return;
    }

    setLoading(true);
    try {
      if (mode === "join") {
        // 先に招待コードの有効性を確認してからアカウントを作る
        const circle = await findCircleByInviteCode(inviteCode.trim());
        if (!circle) {
          Alert.alert("エラー", "招待コードが見つかりません");
          setLoading(false);
          return;
        }
        const firebaseUser = await signUpWithLoginId(loginId, password);
        await createUser(firebaseUser.uid, { name: name.trim(), circleId: circle.id, role: "member" });
        setUser({ id: firebaseUser.uid, name: name.trim(), circleId: circle.id, role: "member" });
      } else {
        const firebaseUser = await signUpWithLoginId(loginId, password);
        const circle = await createCircle(circleName.trim(), firebaseUser.uid);
        await createUser(firebaseUser.uid, { name: name.trim(), circleId: circle.id, role: "admin" });
        setUser({ id: firebaseUser.uid, name: name.trim(), circleId: circle.id, role: "admin" });
        Alert.alert(
          "サークルを作成しました",
          `招待コード: ${circle.inviteCode}\nメンバーにはこのコードを共有してください`
        );
      }
    } catch (e) {
      if (e.code === "auth/email-already-in-use") {
        Alert.alert("エラー", "そのログインIDは既に使われています");
      } else if (e.code === "auth/invalid-email") {
        Alert.alert("エラー", "ログインIDに使用できない文字が含まれています");
      } else {
        Alert.alert("エラー", "登録に失敗しました。時間をおいて再度お試しください");
        console.error(e);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, mode === "join" && styles.tabActive]}
          onPress={() => setMode("join")}
        >
          <Text style={mode === "join" ? styles.tabTextActive : styles.tabText}>
            サークルに参加する
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, mode === "create" && styles.tabActive]}
          onPress={() => setMode("create")}
        >
          <Text style={mode === "create" ? styles.tabTextActive : styles.tabText}>
            サークルを作成する
          </Text>
        </TouchableOpacity>
      </View>

      {mode === "join" ? (
        <>
          <Text style={styles.label}>招待コード</Text>
          <TextInput
            style={styles.input}
            placeholder="例：ABCD1234"
            value={inviteCode}
            onChangeText={setInviteCode}
            autoCapitalize="characters"
          />
        </>
      ) : (
        <>
          <Text style={styles.label}>サークル名</Text>
          <TextInput
            style={styles.input}
            placeholder="例：〇〇大学テニスサークル"
            value={circleName}
            onChangeText={setCircleName}
          />
          <Text style={styles.hintInline}>
            作成すると、あなたが自動的に管理者になります。招待コードは作成後に発行されます。
          </Text>
        </>
      )}

      <Text style={styles.label}>お名前</Text>
      <TextInput style={styles.input} placeholder="山田太郎" value={name} onChangeText={setName} />

      <Text style={styles.label}>ログインID</Text>
      <TextInput
        style={styles.input}
        placeholder="半角英数字（他の人と重複しないID）"
        value={loginId}
        onChangeText={setLoginId}
        autoCapitalize="none"
      />

      <Text style={styles.label}>パスワード</Text>
      <TextInput
        style={styles.input}
        placeholder="6文字以上"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {mode === "join" ? "サークルに参加する" : "サークルを作成する"}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  tabRow: { flexDirection: "row", backgroundColor: "#f5f5f4", borderRadius: 8, padding: 4, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 6 },
  tabActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 12, color: "#666" },
  tabTextActive: { fontSize: 12, color: "#378ADD", fontWeight: "600" },
  label: { fontSize: 12, color: "#666", marginBottom: 4, marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, fontSize: 14 },
  hintInline: { fontSize: 11, color: "#999", marginTop: 6 },
  button: { backgroundColor: "#378ADD", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 24 },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
