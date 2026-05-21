import React, { useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '@/src/contexts/AuthContext';
import { COLORS } from '@/src/theme/colors';
import ProviderQueuesScreen from '@/src/screens/provider/ProviderDashboard';
import CustomerQueueTab from '@/src/screens/customer/QueueTrackingScreen';

export default function QueuesTab() {
  const { userInfo } = useContext(AuthContext);
  const role = userInfo?.role ?? 'Customer';

  if (role === 'ServiceProvider') return <ProviderQueuesScreen />;
  if (role === 'Customer') return <CustomerQueueTab />;

  // Admin sees all queues overview
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Ionicons name="list" size={60} color={COLORS.primary} />
        <Text style={styles.title}>All Queues</Text>
        <Text style={styles.sub}>Admin queue management coming soon.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginTop: 16 },
  sub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8 },
});
