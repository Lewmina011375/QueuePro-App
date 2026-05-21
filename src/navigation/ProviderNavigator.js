import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import ProviderLoginScreen from '../screens/provider/ProviderLoginScreen';
import ProviderDashboard from '../screens/provider/ProviderDashboard';
import ProfileScreen from '../screens/provider/ProfileScreen';
import ServiceListScreen from '../screens/provider/ServiceListScreen';
import AddEditServiceScreen from '../screens/provider/AddEditServiceScreen';
import AvailabilityScreen from '../screens/provider/AvailabilityScreen';
import AppointmentListScreen from '../screens/provider/AppointmentListScreen';
import AppointmentDetailScreen from '../screens/provider/AppointmentDetailScreen';
import ReviewsScreen from '../screens/provider/ReviewsScreen';

const Stack = createStackNavigator();

export default function ProviderNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="ProviderLogin">
        <Stack.Screen
          name="ProviderLogin"
          component={ProviderLoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ProviderDashboard"
          component={ProviderDashboard}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Services"
          component={ServiceListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddEditService"
          component={AddEditServiceScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Availability"
          component={AvailabilityScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Appointments"
          component={AppointmentListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AppointmentDetail"
          component={AppointmentDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Reviews"
          component={ReviewsScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}