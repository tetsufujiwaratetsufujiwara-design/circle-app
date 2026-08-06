import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";

// タイトル/時間のように「過去に追加した選択肢からプルダウンで選ぶ、
// その場で新しい選択肢の追加・削除もできる」入力欄の共通部品。
export default function OptionPickerField({
  label,
  value,
  placeholder = "タップして選択",
  options = [],
  onSelect,
  onAddOption,
  onDeleteOption,
}) {
  const [visible, setVisible] = useState(false);
  const [newOption, setNewOption] = useState("");

  const handleSelect = (option) => {
    onSelect(option);
    setVisible(false);
  };

  const handleAdd = async () => {
    if (!newOption.trim()) return;
    await onAddOption(newOption.trim());
    setNewOption("");
  };

  const handleDelete = (option) => {
    Alert.alert("確認", `「${option}」を選択肢から削除しますか？`, [
      { text: "キャンセル", style: "cancel" },
      { text: "削除", style: "destructive", onPress: () => onDeleteOption(option) },
    ]);
  };

  return (
    <View>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity style={styles.field} onPress={() => setVisible(true)}>
        <Text style={value ? styles.fieldValue : styles.fieldPlaceholder}>
          {value || placeholder}
        </Text>
        <Text style={styles.chevron}>▼</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <TouchableOpacity activeOpacity={1} style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{label || "選択してください"}</Text>

            <FlatList
              data={options}
              keyExtractor={(item) => item}
              style={{ maxHeight: 240 }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>まだ選択肢がありません。下から追加してください</Text>
              }
              renderItem={({ item }) => (
                <View style={styles.optionRow}>
                  <TouchableOpacity style={{ flex: 1 }} onPress={() => handleSelect(item)}>
                    <Text style={styles.optionText}>{item}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>削除</Text>
                  </TouchableOpacity>
                </View>
              )}
            />

            <View style={styles.addRow}>
              <TextInput
                style={styles.addInput}
                placeholder="新しい選択肢を追加"
                value={newOption}
                onChangeText={setNewOption}
              />
              <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
                <Text style={styles.addButtonText}>追加</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.closeButton} onPress={() => setVisible(false)}>
              <Text style={styles.closeButtonText}>閉じる</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, color: "#666", marginBottom: 4, marginTop: 12 },
  field: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldValue: { fontSize: 14, color: "#000" },
  fieldPlaceholder: { fontSize: 14, color: "#999" },
  chevron: { fontSize: 10, color: "#999" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, paddingBottom: 28 },
  sheetTitle: { fontSize: 15, fontWeight: "600", marginBottom: 12 },
  emptyText: { fontSize: 12, color: "#999", paddingVertical: 12 },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  optionText: { fontSize: 14 },
  deleteButton: { paddingHorizontal: 10, paddingVertical: 4 },
  deleteButtonText: { fontSize: 12, color: "#A32D2D" },
  addRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  addInput: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 10, fontSize: 13 },
  addButton: { backgroundColor: "#378ADD", borderRadius: 8, paddingHorizontal: 16, justifyContent: "center" },
  addButtonText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  closeButton: { alignItems: "center", padding: 12, marginTop: 8 },
  closeButtonText: { color: "#666", fontSize: 13 },
});
