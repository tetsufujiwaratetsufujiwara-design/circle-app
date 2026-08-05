import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { getCircle, getCircleMembers, updateUserRole } from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

export default function MemberManagementScreen() {
  const user = useUserStore((s) => s.user);
  const [circle, setCircle] = useState(null);
  const [members, setMembers] = useState([]);

  const loadMembers = () => {
    if (user) getCircleMembers(user.circleId).then(setMembers);
  };

  useEffect(() => {
    if (!user) return;
    getCircle(user.circleId).then(setCircle);
    loadMembers();
  }, [user]);

  const toggleRole = async (member) => {
    const newRole = member.role === "admin" ? "member" : "admin";
    await updateUserRole(member.id, newRole);
    loadMembers();
  };

  return (
    <View style={styles.container}>
      <View style={styles.codeBox}>
        <View>
          <Text style={styles.codeLabel}>招待コード</Text>
          <Text style={styles.codeValue}>{circle?.inviteCode}</Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>メンバー一覧（{members.length}人）</Text>
      <FlatList
        data={members}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.memberRow}>
            <Text style={styles.memberName}>{item.name}</Text>
            <TouchableOpacity onPress={() => toggleRole(item)}>
              <Text style={item.role === "admin" ? styles.adminBadge : styles.memberBadge}>
                {item.role === "admin" ? "管理者" : "メンバー"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  codeBox: { backgroundColor: "#f5f5f4", borderRadius: 12, padding: 12, marginBottom: 16 },
  codeLabel: { fontSize: 12, color: "#666", marginBottom: 2 },
  codeValue: { fontSize: 16, fontWeight: "600", letterSpacing: 2 },
  sectionLabel: { fontSize: 13, color: "#666", marginBottom: 8 },
  memberRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: "#eee" },
  memberName: { fontSize: 13 },
  adminBadge: { fontSize: 11, color: "#185FA5", backgroundColor: "#E6F1FB", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: "hidden" },
  memberBadge: { fontSize: 11, color: "#666", backgroundColor: "#eee", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: "hidden" },
});
