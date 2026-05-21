import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AuthProvider } from '@/src/contexts/AuthContext';

// Keep the native splash visible until we explicitly hide it
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  useEffect(() => {
    // Short delay so our custom JS splash has time to mount before native hides
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(provider)" />
        <Stack.Screen
          name="center-details"
          options={{ headerShown: true, title: 'Center Details', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="queue-tracking"
          options={{ headerShown: true, title: 'Queue Tracking', headerBackTitle: 'Back' }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal', headerShown: true, title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
