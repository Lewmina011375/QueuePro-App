import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '@/src/contexts/AuthContext';
import { COLORS, SHADOWS } from '@/src/theme/colors';
import api from '@/src/services/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  createdAt?: string;
}

const ROLE_COLOR: Record<string, { bg: string; text: string }> = {
  Admin:           { bg: '#EEF2FF', text: '#6366F1' },
  ServiceProvider: { bg: '#ECFDF5', text: '#059669' },
  Customer:        { bg: '#F3F4F6', text: '#374151' },
};

export default function AdminUsersTab() {
  useContext(AuthContext);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users/all');
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch {
      // endpoint may not exist yet — show empty state
    } finally {
      setLoading(false);
    }
  };

  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarText}>{(item.name || 'U')[0].toUpperCase()}</Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        {item.phone ? <Text style={styles.userPhone}>{item.phone}</Text> : null}
      </View>
      <View style={[styles.rolePill, { backgroundColor: ROLE_COLOR[item.role]?.bg || '#F3F4F6' }]}>
        <Text style={[styles.rolePillText, { color: ROLE_COLOR[item.role]?.text || '#374151' }]}>
          {item.role}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>All Users</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{users.length}</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          renderItem={renderUser}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={50} color={COLORS.border} />
              <Text style={styles.emptyText}>No users found.</Text>
              <Text style={styles.emptyHint}>Make sure the backend /users/all endpoint is available.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    gap: 10,
  },
  title: { fontSize: 24, fontWeight: '800', color: '#111827' },
  countBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  countText: { fontSize: 13, fontWeight: '700', color: '#6366F1' },
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    ...SHADOWS.small,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: '#6366F1' },
  userInfo: { flex: 1 },
  userName: { fontSize: 14, fontWeight: '700', color: '#111827' },
  userEmail: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  userPhone: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  rolePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  rolePillText: { fontSize: 11, fontWeight: '700' },
  empty: { alignItems: 'center', marginTop: 80, padding: 32 },
  emptyText: { fontSize: 16, fontWeight: '700', color: '#374151', marginTop: 14 },
  emptyHint: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginTop: 8 },
});
