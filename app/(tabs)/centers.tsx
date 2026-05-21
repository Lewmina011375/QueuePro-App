import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, type Href } from 'expo-router';
import { COLORS, SHADOWS } from '@/src/theme/colors';
import { getMyCenters, deleteCenter } from '@/src/services/providerApi';

type CenterItem = {
  _id?: string;
  id?: string;
  name: string;
  location: string;
  contact: string;
  type?: string;
  packageType?: string;
};

/** Path must match Expo Router linking (route groups like `(provider)` are not in the URL). */
const REGISTER_CENTER_HREF = '/register-center' as const;

function rowId(item: CenterItem): string | null {
  const raw = (item as CenterItem & { _id?: unknown })._id ?? (item as CenterItem & { id?: unknown }).id;
  if (raw == null) return null;
  if (typeof raw === 'string') return raw.trim() || null;
  if (typeof raw === 'object' && raw !== null && 'toHexString' in raw && typeof (raw as { toHexString: () => string }).toHexString === 'function') {
    return (raw as { toHexString: () => string }).toHexString();
  }
  const s = String(raw).trim();
  return s && s !== '[object Object]' ? s : null;
}

export default function CentersTab() {
  const [centers, setCenters] = useState<CenterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCenters = useCallback(async () => {
    const result = await getMyCenters();
    if (result.success) {
      setCenters(result.centers as CenterItem[]);
      setError(null);
    } else {
      setError(typeof result.message === 'string' ? result.message : 'Could not load centers.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        setLoading(true);
        await loadCenters();
        if (!cancelled) setLoading(false);
      })();
      return () => {
        cancelled = true;
      };
    }, [loadCenters])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCenters();
    setRefreshing(false);
  }, [loadCenters]);

  const openCenter = (item: CenterItem) => {
    const id = rowId(item);
    if (!id) {
      Alert.alert('Error', 'This center has no valid id. Pull to refresh and try again.');
      return;
    }
    router.push({
      pathname: '/center/[id]',
      params: { id },
    } as Href);
  };

  const confirmDelete = (item: CenterItem) => {
    const id = rowId(item);
    if (!id) {
      Alert.alert('Error', 'Invalid center id.');
      return;
    }
    const run = async () => {
      const result = await deleteCenter(id);
      if (result.success) {
        await loadCenters();
        return;
      }
      const msg = typeof result.message === 'string' ? result.message : 'Could not delete center.';
      if (Platform.OS === 'web') {
        alert(msg);
      } else {
        Alert.alert('Delete failed', msg);
      }
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Delete “${item.name}”? This cannot be undone.`)) {
        run();
      }
      return;
    }
    Alert.alert('Delete center', `Remove “${item.name}”? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run },
    ]);
  };

  const renderItem = ({ item }: { item: CenterItem }) => {
    return (
      <View style={styles.card}>
        <Pressable
          style={({ pressed }) => [styles.cardMain, pressed && styles.cardMainPressed]}
          onPress={() => openCenter(item)}
        >
          <View style={styles.cardIcon}>
            <Ionicons name="business" size={22} color={COLORS.primary} />
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta} numberOfLines={2}>
              {item.location}
            </Text>
            {item.contact ? (
              <Text style={styles.cardContact} numberOfLines={1}>
                {item.contact}
              </Text>
            ) : null}
            {item.type ? <Text style={styles.cardType}>{item.type}</Text> : null}
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" style={styles.cardChevron} />
        </Pressable>
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.actionEdit}
            onPress={() => openCenter(item)}
            activeOpacity={0.7}
          >
            <Ionicons name="pencil" size={18} color={COLORS.primary} />
            <Text style={styles.actionEditText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionDelete}
            onPress={() => confirmDelete(item)}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.error} />
            <Text style={styles.actionDeleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Centers</Text>
        <Pressable
          style={({ pressed }) => [styles.addBtn, pressed && styles.addBtnPressed]}
          onPress={() => router.push(REGISTER_CENTER_HREF)}
          accessibilityLabel="Add service center"
          hitSlop={12}
        >
          <Ionicons name="add" size={26} color="#fff" />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadCenters}>
            <Text style={styles.retryBtnText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : centers.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="business" size={60} color={COLORS.primary} />
          <Text style={styles.subTitle}>Service Centers</Text>
          <Text style={styles.sub}>
            Create and manage your service centers. Set locations, operating hours and more.
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push(REGISTER_CENTER_HREF)}>
            <Text style={styles.primaryBtnText}>Register a center</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={centers}
          keyExtractor={(item, index) => rowId(item) ?? `center-${index}`}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  addBtnPressed: { opacity: 0.85 },
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  cardMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  cardMainPressed: { backgroundColor: '#F3F4F6' },
  cardChevron: { marginLeft: 4 },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionEdit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#EEF2FF',
  },
  actionEditText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actionDelete: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#FEF2F2',
  },
  actionDeleteText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.error,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardBody: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  cardMeta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  cardContact: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  cardType: { fontSize: 12, color: COLORS.primary, marginTop: 4, fontWeight: '600' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  errorText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 12 },
  retryBtn: { marginTop: 16, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: COLORS.primary, borderRadius: 10 },
  retryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  subTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: 16 },
  sub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  primaryBtn: {
    marginTop: 24,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
