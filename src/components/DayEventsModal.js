import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from "react-native";
import { getAttendanceStatus, setAttendance, getAttendanceCounts } from "../services/firestoreService";

const STATUS_LABEL = { attending: "出席", absent: "欠席", late: "遅刻" };
const colorFor = (status) =>
  status === "attending" ? "#639922" : status === "absent" ? "#E24B4A" : "#E2A03F";
const bgFor = (status) =>
  status === "attending" ? "#EAF3DE" : status === "absent" ? "#FCEBEB" : "#FCF1DE";

export default function DayEventsModal({ visible, date, events, userId, isAdmin, onClose, onAddAnother, onViewDetail, onEdit }) {
  const [statusMap, setStatusMap] = useState({});
  const [countsMap, setCountsMap] = useState({});

  useEffect(() => {
    if (!visible || events.length === 0) return;
    (async () => {
      if (userId) {
        const statusEntries = await Promise.all(
          events.map(async (ev) => [ev.id, await getAttendanceStatus(ev.id, userId)])
        );
        setStatusMap(Object.fromEntries(statusEntries));
      }
      const countEntries = await Promise.all(
        events.map(async (ev) => [ev.id, await getAttendanceCounts(ev.id)])
      );
      setCountsMap(Object.fromEntries(countEntries));
    })();
  }, [visible, events, userId]);

  const handleRespond = async (eventId, status) => {
    setStatusMap((prev) => ({ ...prev, [eventId]: status }));
    await setAttendance(eventId, userId, status);
    const counts = await getAttendanceCounts(eventId);
    setCountsMap((prev) => ({ ...prev, [eventId]: counts }));
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{date} のイベント</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeIcon}>×</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={events}
            keyExtractor={(item) => item.id}
            style={{ maxHeight: 420 }}
            renderItem={({ item }) => {
              const counts = countsMap[item.id] || { attending: 0, absent: 0, late: 0 };
              return (
                <View style={styles.eventCard}>
                  <TouchableOpacity style={styles.countBadge} onPress={() => onViewDetail(item.id)}>
                    <Text style={styles.countBadgeText}>
                      出{counts.attending} 欠{counts.absent} 遅{counts.late}
                    </Text>
                    <Text style={styles.countBadgeLink}>詳細 ›</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => onViewDetail(item.id)} style={styles.eventCardBody}>
                    <Text style={styles.eventTitle}>{item.title}</Text>
                    <Text style={styles.eventMeta}>
                      {item.time}
                      {item.location ? `　${item.location}` : ""}
                    </Text>
                    {!!item.note && <Text style={styles.eventNote}>{item.note}</Text>}
                  </TouchableOpacity>

                  <Text style={styles.respondLabel}>あなたの回答</Text>
                  <View style={styles.respondRow}>
                    {["attending", "absent", "late"].map((status) => {
                      const active = statusMap[item.id] === status;
                      return (
                        <TouchableOpacity
                          key={status}
                          style={[
                            styles.respondButton,
                            active && { backgroundColor: bgFor(status), borderColor: colorFor(status) },
                          ]}
                          onPress={() => handleRespond(item.id, status)}
                        >
                          <Text style={active ? { fontSize: 12, fontWeight: "600", color: colorFor(status) } : styles.respondText}>
                            {STATUS_LABEL[status]}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            }}
          />

          <TouchableOpacity style={styles.addButton} onPress={onAddAnother}>
            <Text style={styles.addButtonText}>＋ この日に別のイベントを追加</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, paddingBottom: 28 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  headerTitle: { fontSize: 15, fontWeight: "600" },
  closeIcon: { fontSize: 22, color: "#999" },
  eventCard: { backgroundColor: "#f5f5f4", borderRadius: 12, padding: 12, marginBottom: 8, position: "relative" },
  eventCardBody: { paddingRight: 74 },
  countBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    alignItems: "flex-end",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  countBadgeText: { fontSize: 10, color: "#444", fontWeight: "600" },
  countBadgeLink: { fontSize: 9, color: "#378ADD", marginTop: 1 },
  eventTitle: { fontSize: 14, fontWeight: "600" },
  eventMeta: { fontSize: 12, color: "#666", marginTop: 2 },
  eventNote: { fontSize: 12, color: "#888", marginTop: 4 },
  respondLabel: { fontSize: 11, color: "#666", marginTop: 10, marginBottom: 6 },
  respondRow: { flexDirection: "row", gap: 6 },
  respondButton: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 8, alignItems: "center", backgroundColor: "#fff" },
  respondText: { fontSize: 12 },
  addButton: { borderWidth: 1, borderColor: "#378ADD", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 8 },
  addButtonText: { color: "#378ADD", fontSize: 14, fontWeight: "600" },
});
