import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, Alert, ScrollView } from "react-native";
import OptionPickerField from "./OptionPickerField";
import {
  createEvent,
  addTitleOption,
  removeTitleOption,
  addTimeOption,
  removeTimeOption,
} from "../services/firestoreService";

export default function EventFormModal({
  visible,
  date, // "YYYY-MM-DD"
  circleId,
  userId,
  titleOptions,
  timeOptions,
  onClose,
  onSaved,
}) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");

  // モーダルを開くたびに入力欄をリセット
  useEffect(() => {
    if (visible) {
      setTitle("");
      setTime("");
      setLocation("");
      setNote("");
    }
  }, [visible]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("入力エラー", "タイトルを選択してください");
      return;
    }
    try {
      await createEvent(circleId, { title, date, time, location, note }, userId);
      onSaved?.();
      onClose();
    } catch (e) {
      Alert.alert("エラー", "保存に失敗しました");
      console.error(e);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{date} のイベントを追加</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeIcon}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 420 }}>
            <OptionPickerField
              label="タイトル"
              value={title}
              options={titleOptions}
              onSelect={setTitle}
              onAddOption={(opt) => addTitleOption(circleId, opt)}
              onDeleteOption={(opt) => removeTitleOption(circleId, opt)}
            />

            <OptionPickerField
              label="時間"
              value={time}
              options={timeOptions}
              onSelect={setTime}
              onAddOption={(opt) => addTimeOption(circleId, opt)}
              onDeleteOption={(opt) => removeTimeOption(circleId, opt)}
            />

            <Text style={styles.label}>場所</Text>
            <TextInput style={styles.input} placeholder="例：体育館" value={location} onChangeText={setLocation} />

            <Text style={styles.label}>備考</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: "top" }]}
              placeholder="持ち物や注意事項など"
              value={note}
              onChangeText={setNote}
              multiline
            />
          </ScrollView>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>保存</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, paddingBottom: 28 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  headerTitle: { fontSize: 15, fontWeight: "600" },
  closeIcon: { fontSize: 22, color: "#999" },
  label: { fontSize: 12, color: "#666", marginBottom: 4, marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, fontSize: 14 },
  saveButton: { backgroundColor: "#378ADD", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 16 },
  saveButtonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
