import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import ProfileScreen from './src/screens/ProfileScreen';
import PlaceholderScreen from './src/screens/PlaceholderScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

export type RootTabParamList = {
  Profile: undefined;
  Shop: undefined;
  Approvals: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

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

function ShopScreen(): React.ReactElement {
  return <PlaceholderScreen title="Shop" />;
}
function ApprovalsScreen(): React.ReactElement {
  return <PlaceholderScreen title="Approvals" />;
}

// Inner navigator — must be inside ThemeProvider to read theme colors
function AppNavigator(): React.ReactElement {
  const { colors, isDark } = useTheme();

  return (
    <NavigationContainer>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: {
            backgroundColor: colors.tabBarBackground,
            borderTopColor: colors.cardBorder,
            borderTopWidth: 1,
          },
          tabBarLabelStyle: {
            fontSize: 11,
          },
          tabBarIcon: ({ focused }) => (
            <TabIcon label={route.name} focused={focused} />
          ),
        })}
      >
        <Tab.Screen name="Profile" component={ProfileScreen} />
        <Tab.Screen name="Shop" component={ShopScreen} />
        <Tab.Screen name="Approvals" component={ApprovalsScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App(): React.ReactElement {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
}
