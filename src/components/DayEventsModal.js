import React from "react";
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from "react-native";

export default function DayEventsModal({ visible, date, events, onClose, onAddAnother, onViewDetail }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{date} のイベント</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeIcon}>×</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={events}
            keyExtractor={(item) => item.id}
            style={{ maxHeight: 320 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.eventCard} onPress={() => onViewDetail(item.id)}>
                <Text style={styles.eventTitle}>{item.title}</Text>
                <Text style={styles.eventMeta}>
                  {item.time}
                  {item.location ? `　${item.location}` : ""}
                </Text>
                {!!item.note && <Text style={styles.eventNote}>{item.note}</Text>}
              </TouchableOpacity>
            )}
          />

          <TouchableOpacity style={styles.addButton} onPress={onAddAnother}>
            <Text style={styles.addButtonText}>＋ この日に別のイベントを追加</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, paddingBottom: 28 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  headerTitle: { fontSize: 15, fontWeight: "600" },
  closeIcon: { fontSize: 22, color: "#999" },
  eventCard: { backgroundColor: "#f5f5f4", borderRadius: 12, padding: 12, marginBottom: 8 },
  eventTitle: { fontSize: 14, fontWeight: "600" },
  eventMeta: { fontSize: 12, color: "#666", marginTop: 2 },
  eventNote: { fontSize: 12, color: "#888", marginTop: 4 },
  addButton: { borderWidth: 1, borderColor: "#378ADD", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 8 },
  addButtonText: { color: "#378ADD", fontSize: 14, fontWeight: "600" },
});
