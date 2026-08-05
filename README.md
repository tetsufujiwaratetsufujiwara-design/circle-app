# サークル出欠管理アプリ

Expo (React Native) + Firebase で作る、サークルのイベント管理・出欠登録・メッセージアプリです。

---

## 0. 前提

- Node.js がインストールされていること
- スマホに「Expo Go」アプリをインストールしていること（App Store / Google Play）
- Googleアカウント（Firebaseプロジェクト作成に使用）

---

## 1. Firebaseプロジェクトの作成

ブラウザでの操作が必要なため、以下の手順を実施してください。

1. https://console.firebase.google.com/ にアクセスし、Googleアカウントでログイン
2. 「プロジェクトを作成」→ プロジェクト名を入力（例：circle-app）→ 作成
3. 左メニューの「構築」→「Firestore Database」→「データベースの作成」
   - ロケーションは `asia-northeast1`（東京）を推奨
   - 開発中は「テストモードで開始」でOK（後述のセキュリティルールに差し替えてください）
4. 左メニューの「構築」→「Authentication」→「Sign-in method」タブ →「匿名」を有効化
   - 本アプリは招待コード方式のため、Firebase Auth自体は「匿名認証」を使い、
     ユーザー識別は Firestore の `users` コレクションで行っています
5. プロジェクトの概要ページ → 「</>」（ウェブアプリを追加）をクリックしてアプリを登録
   - 表示された `firebaseConfig` の値をコピーしておく

6. コピーした値を `src/config/firebaseConfig.js` に貼り付ける

```js
const firebaseConfig = {
  apiKey: "実際の値",
  authDomain: "実際の値",
  projectId: "実際の値",
  storageBucket: "実際の値",
  messagingSenderId: "実際の値",
  appId: "実際の値",
};
```

### サークルデータの初期登録

招待コードでのサインアップを試すには、Firestoreに手動で1件データを作る必要があります。

Firestoreコンソール →「データを開始」→ コレクションID `circles` を作成 → 以下のフィールドを持つドキュメントを1件追加：

| フィールド名 | 型 | 値の例 |
|---|---|---|
| name | string | サンプルサークル |
| inviteCode | string | ABCD1234 |
| memberIds | array | （空でOK、初回は自動では追加されません。運用に合わせて後で管理） |
| adminIds | array | （空でOK） |

これでアプリの招待コード入力画面から `ABCD1234` を使ってサインアップできます。

### Firestoreセキュリティルール（開発用の最低限）

本番運用前に、Firebaseコンソールの Firestore →「ルール」タブで以下のような制限を設定してください（これは簡易版です。運用に合わせて調整してください）。

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 2. プロジェクトのセットアップ（このフォルダ内で実行）

```bash
npm install
npx expo start
```

ターミナルにQRコードが表示されるので、スマホの「Expo Go」アプリ（Androidはアプリ内スキャナ、iPhoneはカメラアプリ）で読み取ると実機で起動します。

---

## 3. フォルダ構成

```
circle-app/
  App.js                        # エントリーポイント
  src/
    config/firebaseConfig.js    # Firebase接続設定（要編集）
    store/useUserStore.js       # ログインユーザー情報のグローバル状態
    navigation/
      RootNavigator.js          # ログイン状態で画面を出し分け
      AuthNavigator.js          # 未ログイン時（ようこそ/新規登録/ログイン）
      MainTabs.js                # ボトムタブ（ホーム/メッセージ/プロフィール）
    screens/
      WelcomeScreen.js            # 新規登録/ログインの選択
      SignUpScreen.js             # 新規登録（サークルに参加 or 作成）
      SignInScreen.js             # ログイン
      HomeScreen.js                # 権限によってAdmin/Memberを出し分けるルーター
      AdminHomeScreen.js          # 管理者用カレンダー（日付タップで作成/追加）
      MemberHomeScreen.js         # メンバー用カレンダー（日付タップで出欠選択）
      EventDetailScreen.js        # イベント詳細・出欠状況一覧
      ChatScreen.js                # サークル全体チャット
      ProfileScreen.js             # プロフィール/設定
      MemberManagementScreen.js   # メンバー管理（管理者）
    components/
      OptionPickerField.js        # プルダウン選択＋選択肢の追加/削除（タイトル/時間で使用）
      EventFormModal.js           # イベント作成モーダル
      DayEventsModal.js           # 選択日の既存イベント一覧モーダル
    services/
      firestoreService.js         # Firestoreへの読み書き関数
      authService.js               # ログインID+パスワード認証
  functions/
    index.js                      # イベント前日リマインドを送るCloud Function
    package.json
```

---

## 4. 現時点で未実装・今後の作業

- **プッシュ通知の送信処理**：イベント作成時・メッセージ送信時に通知を送るCloud Functionsは未実装です（前日リマインドのみ実装済み。下記6章参照）。
- **サインイン方式**：ログインID＋パスワード方式（`firebase/auth`のメール/パスワード認証を、擬似メールアドレスに変換して利用）。招待コードはサークルへの参加時にのみ使用します。
- **イベントのタイトル／時間**：自由入力ではなく、サークルごとに保存された選択肢からプルダウンで選ぶ方式です（`circles.titleOptions` / `circles.timeOptions`）。選択肢はその場で追加・削除できます。
- **出欠ステータス**：出席／欠席／遅刻の3種類に対応しています。管理者もメンバーと同様に自分の出欠を登録できます。
- **カレンダー操作**：
  - 管理者：日付をタップ →その日にイベントが無ければ作成モーダル、既にあれば一覧モーダル（自分の出欠登録、「別のイベントを追加」も可能）
  - メンバー：日付をタップ→カレンダー下のパネルにその日のイベントと出欠ボタン（出席/欠席/遅刻）が表示
- **メンバー管理**：管理者はメンバー一覧から各メンバーの権限（管理者⇔メンバー）を変更できます（管理者が0人にならないよう保護あり）。

---

## 5. 動作確認の流れ（初回）

1. Firebaseの設定を済ませ、`npm install` → `npx expo start`
2. Expo Goでアプリを開く →「新規登録してはじめる」→「サークルを作成する」でサークルを作成（自動的に管理者になります）
3. 表示された招待コードを控えておく
4. 別の端末やログアウト後に、その招待コードで「サークルに参加する」からメンバーとしてサインアップ
5. 管理者側でカレンダーの日付をタップ→イベントを作成（タイトル/時間はプルダウンで選択肢を追加しながら選ぶ）
6. メンバー側でカレンダーの同じ日をタップ→下部パネルで出席/欠席/遅刻を選択
7. メッセージタブでチャット送受信を確認

---

## 6. リマインド機能（Cloud Functions）のデプロイ

イベント前日にサークル全体チャットへ自動でリマインドメッセージを送る機能です（`functions/index.js`）。
これはFirebaseの「Blazeプラン（従量課金）」への切り替えと、開発者側でのコマンド実行が必要です。無料枠内で収まる想定の使用量ですが、クレジットカード登録が必須になる点は留意してください。

### 6-1. Blazeプランに切り替え

Firebaseコンソール → 左下の「アップグレード」→「Blaze（従量課金）」を選択

### 6-2. Firebase CLIをインストール（未インストールの場合）

```bash
npm install -g firebase-tools
firebase login
```

ブラウザが開くのでGoogleアカウントでログインしてください。

### 6-3. プロジェクトとfunctionsを紐付け

`circle-app` フォルダの直下（`functions`フォルダがある場所）で実行します。

```bash
firebase use --add
```

対象のFirebaseプロジェクトを選択してください（エイリアス名は `default` などで構いません）。

### 6-4. デプロイ

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

成功すると `sendEventReminders` という関数がデプロイされます。デフォルトでは**毎日 日本時間20:00**に実行され、「明日」が開催日のイベントがあれば、そのサークルの全体チャットに自動投稿します（重複送信防止のため、送信済みのイベントには`reminderSent`フラグが付きます）。

実行時刻を変えたい場合は `functions/index.js` 内の

```js
schedule: "0 20 * * *",
```

の部分（[cron形式](https://firebase.google.com/docs/functions/schedule-functions)）を編集して再デプロイしてください。
