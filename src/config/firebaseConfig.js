// Firebaseコンソール（プロジェクトの設定 > 全般 > マイアプリ）で発行される
// firebaseConfig の値をここに貼り付けてください。
// 手順は README.md の「1. Firebaseプロジェクトの作成」を参照。

import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCKfil5PhQig7eFN-27PQXBFro7UTOqgWo",
  authDomain: "circle-app-ff8a8.firebaseapp.com",
  projectId: "circle-app-ff8a8",
  storageBucket: "circle-app-ff8a8.firebasestorage.app",
  messagingSenderId: "583748379730",
  appId: "1:583748379730:web:4db6b38584b18d22a66b8b",
  measurementId: "G-8RLLTZPPFH"
};

// 二重初期化を防ぐ
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);

// React Native環境ではAsyncStorageでログイン状態を永続化する
// (アプリを閉じても再ログイン不要にするため)
export const auth = getApps().length
  ? getAuth(app)
  : initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });

export default app;
