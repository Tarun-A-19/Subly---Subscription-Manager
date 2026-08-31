import React, { useContext, useEffect } from 'react';
import { View, Text, ActivityIndicator, Platform, StatusBar, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AuthContext } from '../store/AuthContext';
import { theme } from '../utils/theme';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import DetectedAppsScreen from '../screens/DetectedAppsScreen';
import DiscoverScreen from '../screens/DiscoverScreen';
import ManageScreen from '../screens/ManageScreen';
import UsageScreen from '../screens/UsageScreen';
import SettingsScreen from '../screens/SettingsScreen';
import PlanOptimizerScreen from '../screens/PlanOptimizerScreen';
import RechargeScreen from '../screens/RechargeScreen';
import HistoryScreen from '../screens/HistoryScreen';

import { registerBackgroundSync } from '../services/SyncService';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ── Tab icon mapping ───────────────────────────────────
const TAB_ICONS = {
  Dashboard: { active: '◆', inactive: '◇', label: 'Home' },
  Manage:    { active: '▣', inactive: '▢', label: 'Manage' },
  Discover:  { active: '◉', inactive: '○', label: 'Discover' },
  Settings:  { active: '⬢', inactive: '⬡', label: 'Settings' },
};

function TabIcon({ route, focused }) {
  const config = TAB_ICONS[route.name] || { active: '●', inactive: '○' };
  const icon = focused ? config.active : config.inactive;

  return (
    <View style={[styles.tabIconContainer, focused && styles.tabIconActive]}>
      <Text style={[
        styles.tabIconText,
        { color: focused ? theme.colors.brand : theme.colors.text3 }
      ]}>
        {icon}
      </Text>
    </View>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: theme.colors.brand,
        tabBarInactiveTintColor: theme.colors.text3,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarLabel: TAB_ICONS[route.name]?.label || route.name,
        tabBarIcon: ({ focused }) => <TabIcon route={route} focused={focused} />,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Manage" component={ManageScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { isAuthenticated, isReady } = useContext(AuthContext);

  useEffect(() => {
    if (isAuthenticated) {
      registerBackgroundSync().catch(console.warn);
    }
  }, [isAuthenticated]);

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.brand} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.bgBase} />
      {!isAuthenticated ? (
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bgBase } }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.bgSurface,
          },
          headerTintColor: theme.colors.text1,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 17,
          },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.bgBase },
        }}>
          <Stack.Screen name="MainTabs" component={TabNavigator} options={{ headerShown: false }} />
          <Stack.Screen name="Usage" component={UsageScreen} options={{ title: 'Usage Stats' }} />
          <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analytics' }} />
          <Stack.Screen name="Detected" component={DetectedAppsScreen} options={{ title: 'Detected Apps' }} />
          <Stack.Screen name="PlanOptimizer" component={PlanOptimizerScreen} options={{ title: 'Plan Optimizer' }} />
          <Stack.Screen name="Recharge" component={RechargeScreen} options={{ title: 'Checkout' }} />
          <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'Activity History' }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: theme.colors.bgBase,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabBar: {
    backgroundColor: theme.colors.bgSurface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.bgBorder,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingBottom: Platform.OS === 'ios' ? 26 : 10,
    paddingTop: 10,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabBarLabel: {
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  tabIconContainer: {
    width: 40,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: {
    backgroundColor: theme.colors.brandMuted,
  },
  tabIconText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
