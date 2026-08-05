import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import EventDetailScreen from "../screens/EventDetailScreen";
import MemberManagementScreen from "../screens/MemberManagementScreen";
import ChatScreen from "../screens/ChatScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ title: "ホーム" }} />
      <HomeStack.Screen name="EventDetail" component={EventDetailScreen} options={{ title: "イベント詳細" }} />
    </HomeStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} options={{ title: "プロフィール" }} />
      <ProfileStack.Screen
        name="MemberManagement"
        component={MemberManagementScreen}
        options={{ title: "メンバー管理" }}
      />
    </ProfileStack.Navigator>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="ホーム" component={HomeStackNavigator} />
      <Tab.Screen name="メッセージ" component={ChatScreen} options={{ headerShown: true }} />
      <Tab.Screen name="プロフィール" component={ProfileStackNavigator} />
    </Tab.Navigator>
  );
}
