import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';

import { HapticTab } from '@/components/haptic-tab';
import { AppTheme } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,

        tabBarActiveTintColor: AppTheme.colors.primaryLight,
        tabBarInactiveTintColor: AppTheme.colors.textMuted,

        tabBarStyle: {
          backgroundColor: AppTheme.colors.backgroundElevated,
          borderTopColor: AppTheme.colors.border,
          borderTopWidth: 1,
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 0,
          shadowOpacity: 0,
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          marginTop: 3,
        },

        tabBarItemStyle: {
          paddingVertical: 2,
        },

        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="home" size={23} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />

      <Tabs.Screen
        name="students"
        options={{
          title: 'Students',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="groups" size={23} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />

      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Attendance',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="fact-check" size={23} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="fees"
        options={{
          title: 'Fees',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="account-balance-wallet" size={23} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="api"
        options={{
          title: 'API Center',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="cloud-download" size={23} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />

      <Tabs.Screen
        name="AsyncStorage"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
