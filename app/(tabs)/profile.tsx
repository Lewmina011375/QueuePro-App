import React, { useContext } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AuthContext } from '@/src/contexts/AuthContext';
import { COLORS, SHADOWS } from '@/src/theme/colors';

const ROLE_META: Record<string, { label: string; color: string; bg: string; icon: string }> = {
    Admin:           { label: 'Administrator', color: '#6366F1', bg: '#EEF2FF', icon: 'shield-checkmark' },
    ServiceProvider: { label: 'Service Provider', color: '#059669', bg: '#ECFDF5', icon: 'business' },
    Customer:        { label: 'Customer', color: '#374151', bg: '#F3F4F6', icon: 'person-circle' },
};

export default function ProfileScreen() {
    const { userInfo, logout } = useContext(AuthContext);
    const router = useRouter();
    const role = userInfo?.role ?? 'Customer';
    const meta = ROLE_META[role] ?? ROLE_META.Customer;

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await logout();
                    router.replace('/(auth)/login' as any);
                },
            },
        ]);
    };

    const menuItems = [
        { icon: 'person-outline',     label: 'Edit Profile',       onPress: () => router.push('/edit-profile') },
        { icon: 'lock-closed-outline', label: 'Change Password',   onPress: () => router.push('/change-password') },
        { icon: 'wallet-outline',     label: 'My Wallet',         onPress: () => router.push('/my-wallet') },
        { icon: 'notifications-outline', label: 'Notifications',   onPress: () => router.push('/notifications') },
        { icon: 'help-circle-outline', label: 'Help & Support',    onPress: () => router.push('/help-support') },
        { icon: 'information-circle-outline', label: 'About QueuePro', onPress: () => Alert.alert('QueuePro v1.0.0', 'Smart Queue Management System') },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.screenTitle}>Profile</Text>
                </View>

                {/* Avatar card */}
                <View style={styles.avatarCard}>
                    <View style={styles.avatarCircle}>
                        <Text style={styles.avatarText}>
                            {(userInfo?.name || 'U')[0].toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.nameText}>{userInfo?.name || 'User'}</Text>
                    <Text style={styles.emailText}>{userInfo?.email || ''}</Text>
                    {userInfo?.phone ? (
                        <Text style={styles.phoneText}>{userInfo.phone}</Text>
                    ) : null}
                    <View style={[styles.roleBadge, { backgroundColor: meta.bg }]}>
                        <Ionicons name={meta.icon as any} size={13} color={meta.color} />
                        <Text style={[styles.roleText, { color: meta.color }]}>{meta.label}</Text>
                    </View>
                </View>

                {/* Account details */}
                <View style={styles.detailsCard}>
                    <Text style={styles.detailsTitle}>Account Details</Text>
                    <DetailRow icon="mail-outline" label="Email" value={userInfo?.email || '—'} />
                    <DetailRow icon="call-outline" label="Phone" value={userInfo?.phone || '—'} />
                    <DetailRow icon="key-outline" label="Account ID" value={`#${(userInfo?._id || '').slice(-8).toUpperCase()}`} />
                </View>

                {/* Menu items */}
                <View style={styles.menuCard}>
                    {menuItems.map((item, i) => (
                        <TouchableOpacity
                            key={item.label}
                            style={[styles.menuRow, i < menuItems.length - 1 && styles.menuRowBorder]}
                            onPress={item.onPress}
                            activeOpacity={0.7}
                        >
                            <View style={styles.menuIconBox}>
                                <Ionicons name={item.icon as any} size={20} color={COLORS.primary} />
                            </View>
                            <Text style={styles.menuLabel}>{item.label}</Text>
                            <Ionicons name="chevron-forward" size={16} color={COLORS.border} />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Logout button */}
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
                    <Ionicons name="log-out-outline" size={20} color="#E11D48" />
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

function DetailRow({ icon, label, value }: { icon: string; label: string; value: string }) {
    return (
        <View style={detailStyles.row}>
            <Ionicons name={icon as any} size={16} color={COLORS.textSecondary} style={detailStyles.icon} />
            <Text style={detailStyles.label}>{label}</Text>
            <Text style={detailStyles.value}>{value}</Text>
        </View>
    );
}

const detailStyles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    icon: { marginRight: 10 },
    label: { flex: 1, fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
    value: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
});

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 8,
    },
    screenTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
    },
    avatarCard: {
        backgroundColor: COLORS.surface,
        marginHorizontal: 20,
        marginTop: 12,
        borderRadius: 20,
        alignItems: 'center',
        padding: 28,
        ...SHADOWS.small,
    },
    avatarCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#EEF2FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
        borderWidth: 3,
        borderColor: '#C7D2FE',
    },
    avatarText: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.primary,
    },
    nameText: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
    },
    emailText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
    phoneText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 12,
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    roleText: {
        fontSize: 12,
        fontWeight: '700',
    },
    detailsCard: {
        backgroundColor: COLORS.surface,
        marginHorizontal: 20,
        marginTop: 16,
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingTop: 14,
        ...SHADOWS.small,
    },
    detailsTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    menuCard: {
        backgroundColor: COLORS.surface,
        marginHorizontal: 20,
        marginTop: 16,
        borderRadius: 16,
        paddingHorizontal: 16,
        ...SHADOWS.small,
    },
    menuRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        gap: 12,
    },
    menuRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    menuIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#EEF2FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuLabel: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginHorizontal: 20,
        marginTop: 16,
        paddingVertical: 16,
        backgroundColor: '#FFF1F2',
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#FECDD3',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#E11D48',
    },
});
