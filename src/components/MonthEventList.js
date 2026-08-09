import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { getAttendanceStatus, setAttendance } from "../services/firestoreService";

const STATUS_LABEL = { attending: "出席", absent: "欠席", late: "遅刻" };
const WEEKDAY = ["日", "月", "火", "水", "木", "金", "土"];

const colorFor = (status) =>
  status === "attending" ? "#639922" : status === "absent" ? "#E24B4A" : "#E2A03F";
const bgFor = (status) =>
  status === "attending" ? "#EAF3DE" : status === "absent" ? "#FCEBEB" : "#FCF1DE";

function formatDateJP(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${m}/${d}(${WEEKDAY[dt.getDay()]})`;
}

function todayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// カレンダー下部に表示する「その月の今後のイベント」一覧。
// 終わったイベント（今日より前の日付）は表示しない。
export default function MonthEventList({ events, visibleMonth, userId, isAdmin, onEdit }) {
  const [statusMap, setStatusMap] = useState({});

  const monthEvents = useMemo(() => {
    const today = todayString();
    return events
      .filter((ev) => ev.date.startsWith(visibleMonth) && ev.date >= today)
      .sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  }, [events, visibleMonth]);

  useEffect(() => {
    if (!userId || monthEvents.length === 0) return;
    (async () => {
      const entries = await Promise.all(
        monthEvents.map(async (ev) => [ev.id, await getAttendanceStatus(ev.id, userId)])
      );
      setStatusMap(Object.fromEntries(entries));
    })();
  }, [monthEvents, userId]);

  const handleRespond = async (eventId, status) => {
    setStatusMap((prev) => ({ ...prev, [eventId]: status }));
    await setAttendance(eventId, userId, status);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.sectionLabel}>今月のイベント</Text>

      {monthEvents.length === 0 && (
        <Text style={styles.emptyText}>今月、これから開催予定のイベントはありません</Text>
      )}

      {monthEvents.map((ev) => (
        <View key={ev.id} style={styles.card}>
          {isAdmin && (
            <TouchableOpacity style={styles.editButton} onPress={() => onEdit?.(ev)}>
              <Text style={styles.editButtonText}>編集</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.title}>{ev.title}</Text>
          <Text style={styles.meta}>
            {formatDateJP(ev.date)}
            {ev.time ? `　${ev.time}` : ""}
          </Text>

          <View style={styles.respondRow}>
            {["attending", "absent", "late"].map((status) => {
              const active = statusMap[ev.id] === status;
              return (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.respondButton,
                    active && { backgroundColor: bgFor(status), borderColor: colorFor(status) },
                  ]}
                  onPress={() => handleRespond(ev.id, status)}
                >
                  <Text style={active ? { fontSize: 12, fontWeight: "600", color: colorFor(status) } : styles.respondText}>
                    {STATUS_LABEL[status]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionLabel: { fontSize: 13, color: "#666", marginBottom: 10 },
  emptyText: { fontSize: 12, color: "#999", textAlign: "center", paddingVertical: 24 },
  card: { backgroundColor: "#f5f5f4", borderRadius: 12, padding: 14, marginBottom: 12, position: "relative" },
  editButton: {
    position: "absolute",
    top: 10,
    right: 10,
    borderWidth: 1,
    borderColor: "#FF7A29",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  editButtonText: { fontSize: 11, color: "#FF7A29", fontWeight: "600" },
  title: { fontSize: 15, fontWeight: "600", paddingRight: 50 },
  meta: { fontSize: 12, color: "#666", marginTop: 4 },
  respondRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  respondButton: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 8, alignItems: "center", backgroundColor: "#fff" },
  respondText: { fontSize: 12 },
});
