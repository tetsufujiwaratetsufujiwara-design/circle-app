import React from "react";
import AdminHomeScreen from "./AdminHomeScreen";
import MemberHomeScreen from "./MemberHomeScreen";
import useUserStore from "../store/useUserStore";

// ログインユーザーの権限によって、管理者用/メンバー用のホーム画面を出し分ける
export default function HomeScreen(props) {
  const user = useUserStore((s) => s.user);
  return user?.role === "admin" ? <AdminHomeScreen {...props} /> : <MemberHomeScreen {...props} />;
}
