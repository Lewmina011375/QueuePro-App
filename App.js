import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';

import { AuthProvider, AuthContext } from './src/contexts/AuthContext';
import { COLORS } from './src/theme/colors';

// Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import CustomerDashboard from './src/screens/customer/CustomerDashboard';
import CenterDetailsScreen from './src/screens/customer/CenterDetailsScreen';
import QueueTrackingScreen from './src/screens/customer/QueueTrackingScreen';
import ProviderDashboard from './src/screens/provider/ProviderDashboard';

const Stack = createStackNavigator();

const CustomerStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="CustomerDashboard" component={CustomerDashboard} />
        <Stack.Screen name="CenterDetails" component={CenterDetailsScreen} />
        <Stack.Screen name="QueueTracking" component={QueueTrackingScreen} />
    </Stack.Navigator>
);

const ProviderStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ProviderDashboard" component={ProviderDashboard} />
    </Stack.Navigator>
);

const Navigation = () => {
    const { isLoading, userToken, userInfo } = useContext(AuthContext);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {userToken == null ? (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Register" component={RegisterScreen} />
                    </>
                ) : (
                    <>
                        {userInfo?.role === 'ServiceProvider' ? (
                            <Stack.Screen name="Main" component={ProviderStack} />
                        ) : (
                            <Stack.Screen name="Main" component={CustomerStack} />
                        )}
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default function App() {
    return (
        <AuthProvider>
            <Navigation />
        </AuthProvider>
    );
}
