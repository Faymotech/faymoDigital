import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/DashboardScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import TransfersScreen from '../screens/TransfersScreen';
import LoansScreen from '../screens/LoansScreen';
import AccountScreen from '../screens/AccountScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard', headerTitle: 'FAYMO-MBanking' }} />
      <Tab.Screen name="Onboarding" component={OnboardingScreen} options={{ title: 'KYC', headerTitle: 'FAYMO-MBanking' }} />
      <Tab.Screen name="Transfers" component={TransfersScreen} options={{ title: 'Transfers', headerTitle: 'FAYMO-MBanking' }} />
      <Tab.Screen name="Loans" component={LoansScreen} options={{ title: 'Loans', headerTitle: 'FAYMO-MBanking' }} />
      <Tab.Screen name="Account" component={AccountScreen} options={{ title: 'Account', headerTitle: 'FAYMO-MBanking' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings', headerTitle: 'FAYMO-MBanking' }} />
    </Tab.Navigator>
  );
}
