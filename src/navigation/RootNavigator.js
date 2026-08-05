import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { onAuthStateChanged } from "firebase/auth";
import { ActivityIndicator, View } from "react-native";
import { auth } from "../config/firebaseConfig";
import { getUser } from "../services/firestoreService";
import useUserStore from "../store/useUserStore";
import AuthNavigator from "./AuthNavigator";
import MainTabs from "./MainTabs";

export default function RootNavigator() {
  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    // アプリ起動時、既にログイン済みならFirestoreからプロフィールを復元する
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && !user) {
        const profile = await getUser(firebaseUser.uid);
        if (profile) {
          setUser({ id: firebaseUser.uid, ...profile });
        }
      }
      setCheckingAuth(false);
    });
    return unsubscribe;
  }, []);

  if (checkingAuth) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#378ADD" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
