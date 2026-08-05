// Firebase Authはメールアドレス形式のIDを要求するため、
// 「ログインID」を裏側で `ログインID@circleapp.local` という擬似メールアドレスに変換して使う。
// これにより、ユーザーには「ログインID＋パスワード」という分かりやすい形で
// サインアップ／サインインを提供できる。

import { auth } from "../config/firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";

function toPseudoEmail(loginId) {
  return `${loginId.trim().toLowerCase()}@circleapp.local`;
}

// 新規登録。ログインIDが既に使われている場合は auth/email-already-in-use エラーになる
export async function signUpWithLoginId(loginId, password) {
  const email = toPseudoEmail(loginId);
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  return credential.user;
}

// 既存アカウントでのログイン
export async function signInWithLoginId(loginId, password) {
  const email = toPseudoEmail(loginId);
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}
