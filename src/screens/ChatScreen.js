import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { subscribeToMessages, sendMessage } from "../services/firestoreService";
import useUserStore from "../store/useUserStore";

export default function ChatScreen() {
  const user = useUserStore((s) => s.user);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToMessages(user.circleId, setMessages);
    return unsubscribe;
  }, [user]);

  const handleSend = async () => {
    if (!text.trim()) return;
    await sendMessage(user.circleId, user.id, text.trim());
    setText("");
  };

  const renderMessage = ({ item }) => {
    if (item.isSystem || item.senderId === "system") {
      return (
        <View style={styles.systemRow}>
          <Text style={styles.systemText}>{item.text}</Text>
        </View>
      );
    }
    const isMine = item.senderId === user.id;
    return (
      <View style={[styles.messageRow, isMine && styles.messageRowMine]}>
        <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
          <Text style={isMine ? styles.bubbleTextMine : styles.bubbleText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={{ padding: 12 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="メッセージを入力"
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity onPress={handleSend}>
          <Text style={styles.sendText}>送信</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  messageRow: { marginBottom: 8, alignItems: "flex-start" },
  messageRowMine: { alignItems: "flex-end" },
  bubble: { maxWidth: "75%", borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12 },
  bubbleOther: { backgroundColor: "#f5f5f4" },
  bubbleMine: { backgroundColor: "#E6F1FB" },
  bubbleText: { fontSize: 13 },
  bubbleTextMine: { fontSize: 13, color: "#185FA5" },
  systemRow: { alignItems: "center", marginVertical: 6 },
  systemText: {
    fontSize: 11,
    color: "#946A0F",
    backgroundColor: "#FCF1DE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    textAlign: "center",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 0.5,
    borderTopColor: "#eee",
    padding: 10,
    gap: 8,
  },
  input: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14 },
  sendText: { color: "#378ADD", fontWeight: "600" },
});
