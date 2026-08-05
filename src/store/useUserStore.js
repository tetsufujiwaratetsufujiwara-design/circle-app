// ログイン中のユーザー情報をアプリ全体で共有するためのストア。
// 画面側では `const user = useUserStore((s) => s.user)` のように呼び出す。

import { create } from "zustand";

const useUserStore = create((set) => ({
  user: null, // { id, name, role, circleId }
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}));

export default useUserStore;
