import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { Calendar } from "react-native-calendars";
import {
  subscribeToEvents,
  setAttendance,
  getAttendanceStatus,
} from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

const STATUS_LABEL = { attending: "出席", absent: "欠席", late: "遅刻" };

const colorFor = (status) =>
  status === "attending" ? "#639922" : status === "absent" ? "#E24B4A" : "#E2A03F";
const bgFor = (status) =>
  status === "attending" ? "#EAF3DE" : status === "absent" ? "#FCEBEB" : "#FCF1DE";

export default function MemberHomeScreen({ navigation }) {
  const user = useUserStore((s) => s.user);
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [statusMap, setStatusMap] = useState({}); // eventId -> status

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToEvents(user.circleId, setEvents);
    return unsubscribe;
  }, [user]);

  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [events]);

  const selectedDayEvents = selectedDate ? eventsByDate[selectedDate] || [] : [];

  const markedDates = useMemo(() => {
    const marks = {};
    Object.keys(eventsByDate).forEach((date) => {
      marks[date] = { marked: true };
    });
    return marks;
  }, [eventsByDate]);

  useEffect(() => {
    if (!user || selectedDayEvents.length === 0) return;
    (async () => {
      const entries = await Promise.all(
        selectedDayEvents.map(async (ev) => [ev.id, await getAttendanceStatus(ev.id, user.id)])
      );
      setStatusMap(Object.fromEntries(entries));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, events]);

  const handleRespond = async (eventId, status) => {
    setStatusMap((prev) => ({ ...prev, [eventId]: status })); // 楽観的更新
    await setAttendance(eventId, user.id, status);
  };

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        dayComponent={({ date, state }) => {
          const dayEvents = eventsByDate[date.dateString] || [];
          const isSelected = date.dateString === selectedDate;
          return (
            <TouchableOpacity
              style={[styles.dayCell, isSelected && styles.dayCellSelected]}
              onPress={() => setSelectedDate(date.dateString)}
            >
              <Text style={[styles.dayNumber, state === "disabled" && styles.dayNumberDisabled]}>
                {date.day}
              </Text>
              {dayEvents.slice(0, 1).map((ev) => (
                <Text key={ev.id} numberOfLines={1} style={styles.dayEventTitle}>
                  {ev.title}
                </Text>
              ))}
              {dayEvents.length > 1 && <Text style={styles.dayEventMore}>+{dayEvents.length - 1}</Text>}
            </TouchableOpacity>
          );
        }}
      />

      <ScrollView style={styles.panel} contentContainerStyle={{ padding: 16 }}>
        {!selectedDate && (
          <Text style={styles.emptyText}>カレンダーの日付をタップすると、その日のイベントが表示されます</Text>
        )}

        {selectedDate && selectedDayEvents.length === 0 && (
          <Text style={styles.emptyText}>{selectedDate} にはイベントがありません</Text>
        )}

        {selectedDayEvents.map((ev) => (
          <View key={ev.id} style={styles.eventCard}>
            <Text style={styles.eventTitle}>{ev.title}</Text>
            <Text style={styles.eventMeta}>
              {ev.time}
              {ev.location ? `　${ev.location}` : ""}
            </Text>
            {!!ev.note && <Text style={styles.eventNote}>{ev.note}</Text>}

            <Text style={styles.respondLabel}>あなたの回答</Text>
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
                    <Text style={active ? { fontSize: 13, fontWeight: "600", color: colorFor(status) } : styles.respondText}>
                      {STATUS_LABEL[status]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity onPress={() => navigation.navigate("EventDetail", { eventId: ev.id })}>
              <Text style={styles.detailLink}>出欠状況を見る</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  panel: { flex: 1, borderTopWidth: 0.5, borderTopColor: "#eee" },
  emptyText: { fontSize: 12, color: "#999", textAlign: "center", paddingVertical: 24 },
  dayCell: { alignItems: "center", justifyContent: "flex-start", paddingTop: 4, width: 44, height: 54, borderRadius: 8 },
  dayCellSelected: { backgroundColor: "#E6F1FB" },
  dayNumber: { fontSize: 13 },
  dayNumberDisabled: { color: "#ccc" },
  dayEventTitle: {
    fontSize: 9,
    color: "#378ADD",
    backgroundColor: "#E6F1FB",
    borderRadius: 4,
    paddingHorizontal: 3,
    marginTop: 2,
    maxWidth: 42,
  },
  dayEventMore: { fontSize: 9, color: "#999", marginTop: 1 },
  eventCard: { backgroundColor: "#f5f5f4", borderRadius: 12, padding: 14, marginBottom: 12 },
  eventTitle: { fontSize: 15, fontWeight: "600" },
  eventMeta: { fontSize: 12, color: "#666", marginTop: 4 },
  eventNote: { fontSize: 12, color: "#888", marginTop: 6 },
  respondLabel: { fontSize: 12, color: "#666", marginTop: 12, marginBottom: 6 },
  respondRow: { flexDirection: "row", gap: 8 },
  respondButton: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 10, alignItems: "center", backgroundColor: "#fff" },
  respondText: { fontSize: 13 },
  detailLink: { fontSize: 12, color: "#378ADD", marginTop: 10 },
});
