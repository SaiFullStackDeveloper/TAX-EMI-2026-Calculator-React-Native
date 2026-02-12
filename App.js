import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { theme } from './src/styles/theme';
import TaxCalculatorScreen from './src/screens/TaxCalculatorScreen';
import EMICalculatorScreen from './src/screens/EMICalculatorScreen';

// You can use icons from @expo/vector-icons
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={DarkTheme}>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: theme.colors.surface,
              borderTopColor: theme.colors.border,
              height: 70, // Increased height for better visibility
              paddingBottom: 10,
              paddingTop: 10,
            },
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.textSecondary,
          }}
        >
          <Tab.Screen
            name="Tax Calculator"
            component={TaxCalculatorScreen}
            options={{
              tabBarIcon: ({ color, size }) => (
                <MaterialCommunityIcons name="calculator" color={color} size={size} />
              ),
              tabBarLabel: "Tax Calc"
            }}
          />
          <Tab.Screen
            name="EMI Calculator"
            component={EMICalculatorScreen}
            options={{
              tabBarIcon: ({ color, size }) => (
                <MaterialCommunityIcons name="bank" color={color} size={size} />
              ),
              tabBarLabel: "EMI Calc"
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
