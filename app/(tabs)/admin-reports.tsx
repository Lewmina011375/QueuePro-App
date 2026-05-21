import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '@/src/theme/colors';

const REPORT_ITEMS = [
  { label: 'Daily Active Users',      icon: 'people',       color: '#6366F1', value: '—' },
  { label: 'Queues Created Today',    icon: 'list',         color: '#10B981', value: '—' },
  { label: 'Appointments This Week',  icon: 'calendar',     color: '#8B5CF6', value: '—' },
  { label: 'Total Revenue',           icon: 'card',         color: '#F59E0B', value: '—' },
  { label: 'Avg. Wait Time',          icon: 'time',         color: '#EF4444', value: '—' },
  { label: 'System Uptime',           icon: 'pulse',        color: '#059669', value: '99.9%' },
];

export default function AdminReportsTab() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Reports</Text>
          <Text style={styles.sub}>System analytics and statistics</Text>
        </View>

        <View style={styles.grid}>
          {REPORT_ITEMS.map((item) => (
            <View key={item.label} style={styles.card}>
              <View style={[styles.iconBox, { backgroundColor: `${item.color}18` }]}>
                <Ionicons name={item.icon as any} size={24} color={item.color} />
              </View>
              <Text style={[styles.value, { color: item.color }]}>{item.value}</Text>
              <Text style={styles.label}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.comingSoon}>
          <Ionicons name="bar-chart-outline" size={48} color={COLORS.border} />
          <Text style={styles.comingSoonText}>Full analytics charts coming soon.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827' },
  sub: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 14, gap: 10, marginTop: 8 },
  card: {
    width: '45%',
    flexGrow: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  value: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  label: { fontSize: 12, fontWeight: '600', color: '#6B7280', textAlign: 'center' },
  comingSoon: { alignItems: 'center', paddingVertical: 32 },
  comingSoonText: { fontSize: 14, color: '#9CA3AF', marginTop: 10 },
});
