import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { createEvent } from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

export default function EventFormScreen({ navigation }) {
  const user = useUserStore((s) => s.user);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(""); // YYYY-MM-DD 形式で入力（後日カレンダーピッカーに置き換え可）
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const handleSave = async () => {
    if (!title.trim() || !date.trim()) {
      Alert.alert("入力エラー", "タイトルと日付は必須です");
      return;
    }
    try {
      await createEvent(
        user.circleId,
        { title, date, startTime, endTime, location, description },
        user.id
      );
      // TODO: Cloud Functions側でこのイベント作成をトリガーに
      // サークル全メンバーへプッシュ通知を送信する
      navigation.goBack();
    } catch (e) {
      Alert.alert("エラー", "保存に失敗しました");
      console.error(e);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>タイトル</Text>
      <TextInput style={styles.input} placeholder="例：練習会" value={title} onChangeText={setTitle} />

      <Text style={styles.label}>日付（YYYY-MM-DD）</Text>
      <TextInput style={styles.input} placeholder="2026-08-10" value={date} onChangeText={setDate} />

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>開始</Text>
          <TextInput style={styles.input} placeholder="19:00" value={startTime} onChangeText={setStartTime} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>終了</Text>
          <TextInput style={styles.input} placeholder="21:00" value={endTime} onChangeText={setEndTime} />
        </View>
      </View>

      <Text style={styles.label}>場所</Text>
      <TextInput style={styles.input} placeholder="例：体育館" value={location} onChangeText={setLocation} />

      <Text style={styles.label}>詳細</Text>
      <TextInput
        style={[styles.input, { height: 80, textAlignVertical: "top" }]}
        placeholder="持ち物や注意事項など"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>保存</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  label: { fontSize: 12, color: "#666", marginBottom: 4, marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, fontSize: 14 },
  row: { flexDirection: "row", gap: 10 },
  button: { backgroundColor: "#378ADD", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 24 },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
