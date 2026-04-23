import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import ProfileScreen from './src/screens/ProfileScreen';
import PlaceholderScreen from './src/screens/PlaceholderScreen';
import { Colors } from './src/constants/colors';

export type RootTabParamList = {
  Profile: undefined;
  Shop: undefined;
  Approvals: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

// Simple text icon — replace with an icon library (e.g. @expo/vector-icons) later
function TabIcon({ label, focused }: { label: string; focused: boolean }): React.ReactElement {
  const icons: Record<string, string> = {
    Profile: '👤',
    Shop: '🛒',
    Approvals: '✅',
    Settings: '⚙️',
  };
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{icons[label]}</Text>
  );
}

export default function App(): React.ReactElement {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textSecondary,
          tabBarStyle: {
            backgroundColor: Colors.white,
            borderTopColor: Colors.cardBorder,
            borderTopWidth: 0.5,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
          tabBarIcon: ({ focused }) => (
            <TabIcon label={route.name} focused={focused} />
          ),
        })}
      >
        <Tab.Screen name="Profile" component={ProfileScreen} />
        <Tab.Screen name="Shop">
          {() => <PlaceholderScreen title="Shop" />}
        </Tab.Screen>
        <Tab.Screen name="Approvals">
          {() => <PlaceholderScreen title="Approvals" />}
        </Tab.Screen>
        <Tab.Screen name="Settings">
          {() => <PlaceholderScreen title="Settings" />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}
