import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/theme/colors';

export default function AppointmentsTab() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Appointments</Text>
      </View>
      <View style={styles.center}>
        <Ionicons name="calendar" size={60} color={COLORS.primary} />
        <Text style={styles.subTitle}>Book an Appointment</Text>
        <Text style={styles.sub}>
          Browse service centers and book appointments for your preferred date and time.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  subTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginTop: 16 },
  sub: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 8, lineHeight: 22 },
});
