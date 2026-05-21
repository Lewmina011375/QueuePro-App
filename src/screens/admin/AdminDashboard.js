import React, { useContext, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { AuthContext } from '../../contexts/AuthContext';
import { COLORS, SHADOWS } from '../../theme/colors';
import api from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

const AdminDashboard = () => {
    const { userInfo, logout } = useContext(AuthContext);
    const [stats, setStats] = useState({ users: 0, centers: 0, queues: 0, payments: 0, appointments: 0 });
    const [recentUsers, setRecentUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchStats = async () => {
        try {
            const [usersRes, centersRes, queuesRes, paymentsRes, appointmentsRes] = await Promise.allSettled([
                api.get('/users/all'),
                api.get('/centers'),
                api.get('/queues'),
                api.get('/payments'),
                api.get('/appointments'),
            ]);

            const users    = usersRes.status    === 'fulfilled' ? usersRes.value.data      : [];
            const centers  = centersRes.status  === 'fulfilled' ? centersRes.value.data    : [];
            const queues   = queuesRes.status   === 'fulfilled' ? queuesRes.value.data     : [];
            const payments = paymentsRes.status === 'fulfilled' ? paymentsRes.value.data   : [];
            const appts    = appointmentsRes.status === 'fulfilled' ? appointmentsRes.value.data : [];

            setStats({
                users:        Array.isArray(users)    ? users.length    : 0,
                centers:      Array.isArray(centers)  ? centers.length  : 0,
                queues:       Array.isArray(queues)   ? queues.length   : 0,
                payments:     Array.isArray(payments) ? payments.length : 0,
                appointments: Array.isArray(appts)    ? appts.length    : 0,
            });

            if (Array.isArray(users)) {
                setRecentUsers(users.slice(0, 5));
            }
        } catch (e) {
            console.log('Admin fetchStats error:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchStats(); }, []);

    const onRefresh = () => { setRefreshing(true); fetchStats(); };

    const handleAction = (label) => Alert.alert('Coming Soon', `${label} management will open here.`);

    if (loading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    const STAT_CARDS = [
        { label: 'Total Users',    value: stats.users,        icon: 'people',       color: '#6366F1', bg: '#EEF2FF' },
        { label: 'Service Centers',value: stats.centers,      icon: 'business',     color: '#10B981', bg: '#ECFDF5' },
        { label: 'Active Queues',  value: stats.queues,       icon: 'list',         color: '#F59E0B', bg: '#FFFBEB' },
        { label: 'Payments',       value: stats.payments,     icon: 'card',         color: '#EF4444', bg: '#FEF2F2' },
        { label: 'Appointments',   value: stats.appointments, icon: 'calendar',     color: '#8B5CF6', bg: '#F5F3FF' },
    ];

    const QUICK_ACTIONS = [
        { label: 'Manage Users',        icon: 'person-add',      color: '#6366F1' },
        { label: 'Manage Centers',      icon: 'add-circle',      color: '#10B981' },
        { label: 'Manage Queues',       icon: 'layers',          color: '#F59E0B' },
        { label: 'View Payments',       icon: 'receipt',         color: '#EF4444' },
        { label: 'Appointments Overview', icon: 'calendar-outline', color: '#8B5CF6' },
        { label: 'System Settings',     icon: 'settings',        color: '#374151' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
            >
                {/* ── Header ── */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Admin Portal</Text>
                        <Text style={styles.userName}>{userInfo?.name || 'Administrator'}</Text>
                        <View style={styles.adminBadge}>
                            <Ionicons name="shield-checkmark" size={12} color="#fff" />
                            <Text style={styles.adminBadgeText}>Full Access</Text>
                        </View>
                    </View>
                    <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                        <Ionicons name="log-out-outline" size={18} color="#E11D48" />
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>

                {/* ── Stats Grid ── */}
                <Text style={styles.sectionTitle}>System Overview</Text>
                <View style={styles.statsGrid}>
                    {STAT_CARDS.map((s) => (
                        <View key={s.label} style={[styles.statCard, { backgroundColor: s.bg }]}>
                            <View style={[styles.statIconBox, { backgroundColor: s.color }]}>
                                <Ionicons name={s.icon} size={20} color="#fff" />
                            </View>
                            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                            <Text style={styles.statLabel}>{s.label}</Text>
                        </View>
                    ))}
                </View>

                {/* ── Quick Actions ── */}
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <View style={styles.actionsGrid}>
                    {QUICK_ACTIONS.map((a) => (
                        <TouchableOpacity
                            key={a.label}
                            style={styles.actionCard}
                            onPress={() => handleAction(a.label)}
                            activeOpacity={0.75}
                        >
                            <View style={[styles.actionIconBox, { backgroundColor: `${a.color}18` }]}>
                                <Ionicons name={a.icon} size={24} color={a.color} />
                            </View>
                            <Text style={styles.actionLabel}>{a.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* ── Recent Users ── */}
                <Text style={styles.sectionTitle}>Recent Users</Text>
                <View style={styles.usersCard}>
                    {recentUsers.length === 0 ? (
                        <Text style={styles.emptyText}>No user data available.</Text>
                    ) : (
                        recentUsers.map((u, i) => (
                            <View key={u._id || i} style={[styles.userRow, i < recentUsers.length - 1 && styles.userRowBorder]}>
                                <View style={styles.avatarCircle}>
                                    <Text style={styles.avatarText}>{(u.name || 'U')[0].toUpperCase()}</Text>
                                </View>
                                <View style={styles.userInfo}>
                                    <Text style={styles.userNameText}>{u.name}</Text>
                                    <Text style={styles.userEmail}>{u.email}</Text>
                                </View>
                                <View style={[styles.rolePill, { backgroundColor: ROLE_COLOR[u.role]?.bg || '#F3F4F6' }]}>
                                    <Text style={[styles.rolePillText, { color: ROLE_COLOR[u.role]?.text || '#374151' }]}>
                                        {u.role}
                                    </Text>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const ROLE_COLOR = {
    Admin:           { bg: '#EEF2FF', text: '#6366F1' },
    ServiceProvider: { bg: '#ECFDF5', text: '#059669' },
    Customer:        { bg: '#F3F4F6', text: '#374151' },
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loader: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 16,
    },
    greeting: {
        fontSize: 13,
        color: COLORS.textSecondary,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    userName: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 2,
    },
    adminBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 6,
        backgroundColor: '#6366F1',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    adminBadgeText: {
        fontSize: 11,
        color: '#fff',
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#FFE4E6',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
    },
    logoutText: {
        color: '#E11D48',
        fontWeight: '600',
        fontSize: 13,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginHorizontal: 20,
        marginBottom: 12,
        marginTop: 4,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 14,
        gap: 10,
        marginBottom: 20,
    },
    statCard: {
        width: '29%',
        flexGrow: 1,
        borderRadius: 16,
        padding: 14,
        alignItems: 'center',
        ...SHADOWS.small,
    },
    statIconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    statValue: {
        fontSize: 24,
        fontWeight: '800',
    },
    statLabel: {
        fontSize: 11,
        color: COLORS.textSecondary,
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 2,
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 14,
        gap: 10,
        marginBottom: 20,
    },
    actionCard: {
        width: '29%',
        flexGrow: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        ...SHADOWS.small,
    },
    actionIconBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    actionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        textAlign: 'center',
    },
    usersCard: {
        backgroundColor: COLORS.surface,
        marginHorizontal: 20,
        borderRadius: 16,
        overflow: 'hidden',
        ...SHADOWS.small,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        gap: 12,
    },
    userRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    avatarCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EEF2FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#6366F1',
    },
    userInfo: {
        flex: 1,
    },
    userNameText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },
    userEmail: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    rolePill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    rolePillText: {
        fontSize: 11,
        fontWeight: '700',
    },
    emptyText: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        fontSize: 14,
        padding: 24,
    },
});

export default AdminDashboard;
