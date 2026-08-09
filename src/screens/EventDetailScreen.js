import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import {
  getEvent,
  setAttendance,
  subscribeToAttendances,
  getCircleMembers,
} from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

const STATUS_LABEL = { attending: "出席", absent: "欠席", late: "遅刻" };
const STATUS_COLOR = { attending: "#3B6D11", absent: "#A32D2D", late: "#946A0F" };

export default function EventDetailScreen({ route }) {
  const { eventId } = route.params;
  const user = useUserStore((s) => s.user);
  const [event, setEvent] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    getEvent(eventId).then(setEvent);
    if (user) getCircleMembers(user.circleId).then(setMembers);
    const unsubscribe = subscribeToAttendances(eventId, setAttendances);
    return unsubscribe;
  }, [eventId]);

  const myStatus = attendances.find((a) => a.userId === user?.id)?.status;

  const counts = {
    attending: attendances.filter((a) => a.status === "attending").length,
    absent: attendances.filter((a) => a.status === "absent").length,
    late: attendances.filter((a) => a.status === "late").length,
    pending: Math.max(members.length - attendances.length, 0),
  };

  const nameOf = (userId) => members.find((m) => m.id === userId)?.name || "不明";

  const handleRespond = async (status) => {
    await setAttendance(eventId, user.id, status);
  };

  if (!event) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.meta}>
        {event.date}　{event.time}
        {event.location ? `　${event.location}` : ""}
      </Text>
      {!!event.note && <Text style={styles.desc}>{event.note}</Text>}

      <Text style={styles.sectionLabel}>あなたの回答</Text>
      <View style={styles.respondRow}>
        {["attending", "absent", "late"].map((status) => {
          const active = myStatus === status;
          return (
            <TouchableOpacity
              key={status}
              style={[styles.respondButton, active && styles.respondButtonActive]}
              onPress={() => handleRespond(status)}
            >
              <Text style={active ? { fontWeight: "600", color: STATUS_COLOR[status] } : styles.respondText}>
                {STATUS_LABEL[status]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>出欠状況（{members.length}人中）</Text>
      <View style={styles.countRow}>
        <View style={styles.countBox}>
          <Text style={styles.countNumber}>{counts.attending}</Text>
          <Text style={styles.countLabel}>出席</Text>
        </View>
        <View style={styles.countBox}>
          <Text style={styles.countNumber}>{counts.absent}</Text>
          <Text style={styles.countLabel}>欠席</Text>
        </View>
        <View style={styles.countBox}>
          <Text style={styles.countNumber}>{counts.late}</Text>
          <Text style={styles.countLabel}>遅刻</Text>
        </View>
        <View style={styles.countBox}>
          <Text style={styles.countNumber}>{counts.pending}</Text>
          <Text style={styles.countLabel}>未回答</Text>
        </View>
      </View>

      {attendances.filter((a) => a.status === "attending").length > 0 && (
        <Text style={{fontSize: 13, color: STATUS_COLOR["attending"], marginBottom: 8, marginTop: 8 }}>出席者</Text>
      )}
      {attendances
      .filter((a) => a.status === "attending")
      .map((a) => (
        <View key={a.userId} style={styles.memberRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{nameOf(a.userId)?.[1] || "?"}</Text>
          </View>
          <Text style={styles.memberName}>{nameOf(a.userId)}</Text>
          <Text style={{ fontSize: 13, color: STATUS_COLOR[a.status] || "#666" }}>
            {STATUS_LABEL[a.status] || a.status}
          </Text>
        </View>
      ))}
      {attendances.filter((a) => a.status === "absent").length > 0 && (
        <Text style={{fontSize: 13, color: STATUS_COLOR["absent"], marginBottom: 8, marginTop: 8 }}>欠席者</Text>
      )}
      {attendances
      .filter((a) => a.status === "absent")
      .map((a) => (
        <View key={a.userId} style={styles.memberRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{nameOf(a.userId)?.[1] || "?"}</Text>
          </View>
          <Text style={styles.memberName}>{nameOf(a.userId)}</Text>
          <Text style={{ fontSize: 13, color: STATUS_COLOR[a.status] || "#666" }}>
            {STATUS_LABEL[a.status] || a.status}
          </Text>
        </View>
      ))}

      {attendances.filter((a) => a.status === "late").length > 0 && (
        <Text style={{fontSize: 13, color: STATUS_COLOR["late"], marginBottom: 8, marginTop: 8 }}>遅刻者</Text>
      )}
      {attendances
      .filter((a) => a.status === "late")
      .map((a) => (
        <View key={a.userId} style={styles.memberRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{nameOf(a.userId)?.[1] || "?"}</Text>
          </View>
          <Text style={styles.memberName}>{nameOf(a.userId)}</Text>
          <Text style={{ fontSize: 13, color: STATUS_COLOR[a.status] || "#666" }}>
            {STATUS_LABEL[a.status] || a.status}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 8 },
  meta: { fontSize: 13, color: "#666", marginBottom: 12 },
  desc: { fontSize: 13, color: "#666", backgroundColor: "#f5f5f4", borderRadius: 12, padding: 12, marginBottom: 16 },
  sectionLabel: { fontSize: 13, color: "#666", marginBottom: 8, marginTop: 8 },
  respondRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  respondButton: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, alignItems: "center" },
  respondButtonActive: { backgroundColor: "#f5f5f4" },
  respondText: { fontSize: 14 },
  countRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  countBox: { flex: 1, backgroundColor: "#f5f5f4", borderRadius: 8, padding: 10, alignItems: "center" },
  countNumber: { fontSize: 18, fontWeight: "600" },
  countLabel: { fontSize: 10, color: "#666" },
  memberRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: "#eee" },
  memberName: { fontSize: 13 },
  avatar: { width: 40, height: 40, borderRadius: 28, backgroundColor: "#ffb6c1", alignItems: "center", justifyContent: "center", marginBottom: 8 },
  avatarText: { fontSize: 15, fontWeight: "600", color: "#000000" },
});
