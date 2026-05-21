import { Tabs, useRouter, usePathname } from 'expo-router';
import React, { useContext, useEffect } from 'react';
import { ActivityIndicator, View, Text, TouchableOpacity, SafeAreaView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '@/src/contexts/AuthContext';

const MENU_ITEMS = [
  { label: 'Home', route: '/(tabs)', icon: 'home' },
  { label: 'Manage', route: '/(tabs)/queues', icon: 'list' },
  { label: 'Centers', route: '/(tabs)/centers', icon: 'business' },
  { label: 'Profile', route: '/(tabs)/profile', icon: 'person-circle' },
];

export default function TabLayout() {
  const { userToken, userInfo, isLoading } = useContext(AuthContext);
  const router = useRouter();
  const pathname = usePathname();

  const isAdmin = userInfo?.role === 'Admin';
  const isProvider = userInfo?.role === 'ServiceProvider';
  const isCustomer = userInfo?.role === 'Customer';

  // Auth guard — redirect unauthenticated users to login
  useEffect(() => {
    if (!isLoading && !userToken) {
      router.replace('/(auth)/login' as any);
    }
  }, [isLoading, userToken]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (!userToken) return null;

  const menuItems = MENU_ITEMS.filter((item) => {
    if (item.route === '/(tabs)/queues' && isAdmin) return false;
    if (item.route === '/(tabs)/centers' && !isProvider) return false;
    return true;
  }).map((item) => {
    if (item.route === '/(tabs)/queues') {
      return {
        ...item,
        label: isProvider ? 'Manage' : 'Queues',
      };
    }
    return item;
  });

  const normalizedPath = pathname === '/' ? '/(tabs)' : pathname;

  return (
    <View style={styles.container}>
      <View style={styles.contentWrapper}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { display: 'none' },
          }}
        >
        {/* ── Home ── visible to everyone */}
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
          }}
        />

        {/* ── Queues ── Customer & Provider */}
        <Tabs.Screen
          name="queues"
          options={{
            title: 'Queues',
            href: !isAdmin ? '/(tabs)/queues' : null,
          }}
        />

        {/* ── Centers ── Provider only */}
        <Tabs.Screen
          name="centers"
          options={{
            title: 'Centers',
            href: isProvider ? '/(tabs)/centers' : null,
          }}
        />

        {/* ── Profile ── visible to everyone */}
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
          }}
        />

        {/* ── hidden legacy screens ── */}
        <Tabs.Screen name="appointments" options={{ href: null }} />
        <Tabs.Screen name="admin-users" options={{ href: null }} />
        <Tabs.Screen name="admin-reports" options={{ href: null }} />
        <Tabs.Screen name="explore" options={{ href: null }} />
      </Tabs>
    </View>

      <SafeAreaView style={styles.bottomNavWrapper}>
        <View style={styles.menuBar}>
          {menuItems.map((item) => {
            const active =
              normalizedPath === item.route || normalizedPath?.startsWith(item.route + '/');
            return (
              <TouchableOpacity
                key={item.route}
                style={styles.menuItem}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={item.icon as any}
                  size={20}
                  color={active ? '#2563EB' : '#9CA3AF'}
                />
                <Text style={[styles.menuLabel, active && styles.menuLabelActive]}>
                  {item.label}
                </Text>
                <View style={[styles.indicator, active && styles.indicatorActive]} />
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  contentWrapper: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  bottomNavWrapper: { backgroundColor: '#fff' },
  menuBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#E5E7EB', backgroundColor: '#fff' },
  menuItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  menuLabel: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  menuLabelActive: { color: '#2563EB', fontWeight: '700' },
  indicator: { width: '60%', height: 2, borderRadius: 1, backgroundColor: 'transparent', marginTop: 6 },
  indicatorActive: { backgroundColor: '#2563EB' },
});

