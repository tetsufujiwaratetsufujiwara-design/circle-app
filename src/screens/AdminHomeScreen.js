import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Calendar } from "react-native-calendars";
import {
  subscribeToEvents,
  subscribeToCircle,
} from "../services/firestoreService";
import EventFormModal from "../components/EventFormModal";
import DayEventsModal from "../components/DayEventsModal";
import useUserStore from "../store/useUserStore";

export default function AdminHomeScreen({ navigation }) {
  const user = useUserStore((s) => s.user);
  const [events, setEvents] = useState([]);
  const [circle, setCircle] = useState(null);

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [dayModalVisible, setDayModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    if (!user) return;
    const unsubEvents = subscribeToEvents(user.circleId, setEvents);
    const unsubCircle = subscribeToCircle(user.circleId, setCircle);
    return () => {
      unsubEvents();
      unsubCircle();
    };
  }, [user]);

  // 日付ごとにイベントをグルーピング
  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [events]);

  // react-native-calendarsはmarkedDatesの変化を検知して初めて日付セルを再描画するため、
  // dayComponentの中身だけを変えても更新されないことがある。ダミーの印として渡しておく。
  const markedDates = useMemo(() => {
    const marks = {};
    Object.keys(eventsByDate).forEach((date) => {
      marks[date] = { marked: true };
    });
    return marks;
  }, [eventsByDate]);

  const handleDayPress = (day) => {
    const dateStr = day.dateString;
    setSelectedDate(dateStr);
    const dayEvents = eventsByDate[dateStr] || [];
    if (dayEvents.length === 0) {
      // その日にまだイベントが無い → 作成モーダル（イベント作成）
      setCreateModalVisible(true);
    } else {
      // 既にイベントがある → 一覧モーダル（イベント追加/確認）
      setDayModalVisible(true);
    }
  };

  const handleAddAnother = () => {
    setDayModalVisible(false);
    setCreateModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.calendarBox}>
        <Calendar
          onDayPress={handleDayPress}
          markedDates={markedDates}
          firstDay={0}
          theme={{
            textMonthFontSize: 20,
            textMonthFontWeight: "700",
            monthTextColor: "#222",
            textDayHeaderFontSize: 13,
          }}
          dayComponent={({ date, state }) => {
            const dayEvents = eventsByDate[date.dateString] || [];
            return (
              <TouchableOpacity style={styles.dayCell} onPress={() => handleDayPress(date)}>
                <Text style={[styles.dayNumber, state === "disabled" && styles.dayNumberDisabled]}>
                  {date.day}
                </Text>
                {dayEvents.slice(0, 1).map((ev) => (
                  <View key={ev.id} style={styles.dayEventBadge}>
                    <Text numberOfLines={2} style={styles.dayEventBadgeText}>
                      {ev.title}
                    </Text>
                  </View>
                ))}
                {dayEvents.length > 1 && <Text style={styles.dayEventMore}>+{dayEvents.length - 1}</Text>}
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <Text style={styles.hint}>カレンダーの日付をタップしてイベントを作成・確認できます</Text>

      <EventFormModal
        visible={createModalVisible}
        date={selectedDate}
        circleId={user?.circleId}
        userId={user?.id}
        titleOptions={circle?.titleOptions || []}
        timeOptions={circle?.timeOptions || []}
        onClose={() => setCreateModalVisible(false)}
      />

      <DayEventsModal
        visible={dayModalVisible}
        date={selectedDate}
        events={eventsByDate[selectedDate] || []}
        userId={user?.id}
        onClose={() => setDayModalVisible(false)}
        onAddAnother={handleAddAnother}
        onViewDetail={(eventId) => {
          setDayModalVisible(false);
          navigation.navigate("EventDetail", { eventId });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  calendarBox: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, margin: 12, overflow: "hidden" },
  hint: { fontSize: 12, color: "#999", textAlign: "center", padding: 12 },
  dayCell: { alignItems: "center", justifyContent: "flex-start", paddingTop: 1, width: 44, height: 62 },
  dayNumber: { fontSize: 16 },
  dayNumberDisabled: { color: "#ccc" },
  dayEventBadge: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: "#E6F1FB",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  dayEventBadgeText: { fontSize: 9, color: "#378ADD", textAlign: "center" },
  dayEventMore: { fontSize: 9, color: "#999", marginTop: 1 },
});
