// Firestoreへのデータ読み書きをまとめたファイル。
// 画面側はこの関数群を呼び出すだけで、Firestoreの詳細を意識しなくてよいようにしている。

import { db } from "../config/firebaseConfig";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";

/* -------------------- circles / 招待コード -------------------- */

// 招待コードを生成（8桁の英数字）
function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 紛らわしい文字(0,O,1,I)を除外
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// 新しいサークルを作成する（作成者は自動的にadminIdsに入る）
export async function createCircle(name, adminUserId) {
  const inviteCode = generateInviteCode();
  const docRef = await addDoc(collection(db, "circles"), {
    name,
    inviteCode,
    adminIds: [adminUserId],
    memberIds: [adminUserId],
    titleOptions: [],
    timeOptions: [],
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, name, inviteCode };
}

// 招待コードからサークルを検索する（サインアップ時に使用）
export async function findCircleByInviteCode(inviteCode) {
  const q = query(
    collection(db, "circles"),
    where("inviteCode", "==", inviteCode)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const docSnap = snapshot.docs[0];
  return { id: docSnap.id, ...docSnap.data() };
}

export async function getCircle(circleId) {
  const snap = await getDoc(doc(db, "circles", circleId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// サークル情報（タイトル/時間の選択肢を含む）をリアルタイム取得
export function subscribeToCircle(circleId, onUpdate) {
  return onSnapshot(doc(db, "circles", circleId), (snap) => {
    onUpdate(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

// イベントタイトルの選択肢を追加/削除
export async function addTitleOption(circleId, option) {
  await updateDoc(doc(db, "circles", circleId), { titleOptions: arrayUnion(option) });
}
export async function removeTitleOption(circleId, option) {
  await updateDoc(doc(db, "circles", circleId), { titleOptions: arrayRemove(option) });
}

// 時間の選択肢を追加/削除
export async function addTimeOption(circleId, option) {
  await updateDoc(doc(db, "circles", circleId), { timeOptions: arrayUnion(option) });
}
export async function removeTimeOption(circleId, option) {
  await updateDoc(doc(db, "circles", circleId), { timeOptions: arrayRemove(option) });
}

/* -------------------- users -------------------- */

export async function createUser(userId, { name, circleId, role }) {
  await setDoc(doc(db, "users", userId), {
    name,
    circleId,
    role, // "admin" | "member"
    expoPushToken: null,
    createdAt: serverTimestamp(),
  });
}

export async function getUser(userId) {
  const snap = await getDoc(doc(db, "users", userId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function updateUserPushToken(userId, token) {
  await updateDoc(doc(db, "users", userId), { expoPushToken: token });
}

export async function updateUserRole(userId, role) {
  await updateDoc(doc(db, "users", userId), { role });
}

export async function getCircleMembers(circleId) {
  const q = query(collection(db, "users"), where("circleId", "==", circleId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* -------------------- events -------------------- */

export async function createEvent(circleId, eventData, createdBy) {
  return addDoc(collection(db, "events"), {
    circleId,
    ...eventData, // title, date, time, location, note
    createdBy,
    createdAt: serverTimestamp(),
  });
}

export async function updateEvent(eventId, eventData) {
  await updateDoc(doc(db, "events", eventId), eventData);
}

export async function deleteEvent(eventId) {
  await deleteDoc(doc(db, "events", eventId));
}

// サークルのイベント一覧をリアルタイム取得（onUpdateはコールバック関数）
export function subscribeToEvents(circleId, onUpdate) {
  const q = query(
    collection(db, "events"),
    where("circleId", "==", circleId),
    orderBy("date", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    const events = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(events);
  });
}

export async function getEvent(eventId) {
  const snap = await getDoc(doc(db, "events", eventId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/* -------------------- attendances (出欠) -------------------- */

// 特定イベント×ユーザーの出欠を1件取得（カレンダーの下パネルでの選択状態表示に使用）
export async function getAttendanceStatus(eventId, userId) {
  const snap = await getDoc(doc(db, "attendances", `${eventId}_${userId}`));
  return snap.exists() ? snap.data().status : null;
}

// イベントの出欠集計（出席/欠席/遅刻の人数）を1回だけ取得（モーダルでの簡易表示に使用）
export async function getAttendanceCounts(eventId) {
  const q = query(collection(db, "attendances"), where("eventId", "==", eventId));
  const snapshot = await getDocs(q);
  const counts = { attending: 0, absent: 0, late: 0 };
  snapshot.forEach((docSnap) => {
    const status = docSnap.data().status;
    if (counts[status] !== undefined) counts[status] += 1;
  });
  return counts;
}

// ドキュメントIDは `${eventId}_${userId}` に固定し、1人1イベント1レコードにする
export async function setAttendance(eventId, userId, status, comment = "") {
  const attendanceId = `${eventId}_${userId}`;
  await setDoc(doc(db, "attendances", attendanceId), {
    eventId,
    userId,
    status, // "attending" | "absent" | "late" | "pending"
    comment,
    respondedAt: serverTimestamp(),
  });
}

// 特定イベントの出欠一覧をリアルタイム取得
export function subscribeToAttendances(eventId, onUpdate) {
  const q = query(
    collection(db, "attendances"),
    where("eventId", "==", eventId)
  );
  return onSnapshot(q, (snapshot) => {
    const attendances = snapshot.docs.map((d) => d.data());
    onUpdate(attendances);
  });
}

/* -------------------- messages (サークル全体チャット) -------------------- */

export async function sendMessage(circleId, senderId, text) {
  await addDoc(collection(db, "messages"), {
    circleId,
    senderId,
    text,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToMessages(circleId, onUpdate) {
  const q = query(
    collection(db, "messages"),
    where("circleId", "==", circleId),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(messages);
  });
}
