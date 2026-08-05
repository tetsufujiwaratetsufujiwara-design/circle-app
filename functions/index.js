// イベント前日にサークル全体チャットへリマインドメッセージを自動投稿するCloud Function。
//
// デプロイ方法は README.md の「6. リマインド機能（Cloud Functions）のデプロイ」を参照。

const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

// 日本時間で「明日」の日付を YYYY-MM-DD 形式で取得
function getTomorrowDateStringJST() {
  const now = new Date();
  // UTC時刻に9時間足してJSTのDateにする
  const jstNow = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const tomorrow = new Date(jstNow);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const y = tomorrow.getUTCFullYear();
  const m = String(tomorrow.getUTCMonth() + 1).padStart(2, "0");
  const d = String(tomorrow.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// 毎日 日本時間 20:00 に実行し、「明日」が開催日のイベントについてリマインドを送る
exports.sendEventReminders = onSchedule(
  {
    schedule: "0 20 * * *",
    timeZone: "Asia/Tokyo",
  },
  async () => {
    const tomorrow = getTomorrowDateStringJST();

    const eventsSnap = await db
      .collection("events")
      .where("date", "==", tomorrow)
      .get();

    if (eventsSnap.empty) {
      console.log(`明日(${tomorrow})のイベントはありません`);
      return;
    }

    const tasks = eventsSnap.docs.map(async (docSnap) => {
      const event = docSnap.data();

      // 既にリマインド済みなら送らない（関数の再実行対策）
      if (event.reminderSent) return;

      const timePart = event.time ? ` ${event.time}` : "";
      const locationPart = event.location ? `／${event.location}` : "";
      const text = `【リマインド】明日(${tomorrow})は「${event.title}」があります${timePart}${locationPart}`;

      await db.collection("messages").add({
        circleId: event.circleId,
        senderId: "system",
        isSystem: true,
        text,
        createdAt: FieldValue.serverTimestamp(),
      });

      await docSnap.ref.update({ reminderSent: true });
    });

    await Promise.all(tasks);
    console.log(`${eventsSnap.size}件のイベントについてリマインドを送信しました`);
  }
);
