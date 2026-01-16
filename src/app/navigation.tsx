import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { theme } from '../theme';
import { DoctorListScreen } from '../features/booking/screens/DoctorListScreen';
import { DoctorDetailsScreen } from '../features/booking/screens/DoctorDetailsScreen';
import { MyBookingsScreen } from '../features/booking/screens/MyBookingsScreen';

// Stack param list for Doctors tab
export type DoctorStackParamList = {
  DoctorList: undefined;
  DoctorDetails: { doctorName: string };
};

// Stack param list for Bookings tab
export type BookingsStackParamList = {
  MyBookingsList: undefined;
};

// Root tab param list
export type RootTabParamList = {
  DoctorsTab: undefined;
  MyBookingsTab: undefined;
};

const DoctorStack = createNativeStackNavigator<DoctorStackParamList>();
const BookingsStack = createNativeStackNavigator<BookingsStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

const stackScreenOptions = {
  headerStyle: {
    backgroundColor: theme.colors.surface,
  },
  headerTintColor: theme.colors.text,
  headerTitleStyle: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: theme.typography.h2.fontWeight as any,
  },
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: {
    backgroundColor: theme.colors.background,
  },
};

const DoctorStackNavigator = () => {
  return (
    <DoctorStack.Navigator id="DoctorStack" screenOptions={stackScreenOptions}>
      <DoctorStack.Screen
        name="DoctorList"
        component={DoctorListScreen}
        options={{ title: 'Find a Doctor' }}
      />
      <DoctorStack.Screen
        name="DoctorDetails"
        component={DoctorDetailsScreen}
        options={({ route }) => ({ title: route.params.doctorName })}
      />
    </DoctorStack.Navigator>
  );
};

const MyBookingsStackNavigator = () => {
  return (
    <BookingsStack.Navigator
      id="BookingsStack"
      screenOptions={stackScreenOptions}
    >
      <BookingsStack.Screen
        name="MyBookingsList"
        component={MyBookingsScreen}
        options={{ title: 'My Bookings' }}
      />
    </BookingsStack.Navigator>
  );
};

export const Navigation = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          id="MainTabs"
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: theme.colors.surface,
              borderTopColor: theme.colors.border,
            },
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.textSecondary,
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
            },
          }}
        >
          <Tab.Screen
            name="DoctorsTab"
            component={DoctorStackNavigator}
            options={{
              title: 'Doctors',
              tabBarIcon: ({ color }) => (
                <Text style={[styles.tabIcon, { color }]}>🩺</Text>
              ),
            }}
          />
          <Tab.Screen
            name="MyBookingsTab"
            component={MyBookingsStackNavigator}
            options={{
              title: 'My Bookings',
              tabBarIcon: ({ color }) => (
                <Text style={[styles.tabIcon, { color }]}>🗓️</Text>
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 20,
  },
});
