import React from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '@/src/theme/colors';

const MOCK_NOTIFICATIONS = [
    { id: '1', title: 'Booking Confirmed', message: 'Your appointment at Hair Cut Max is confirmed for tomorrow.', time: '2h ago', type: 'success' },
    { id: '2', title: 'Queue Update', message: 'Only 2 people ahead of you in the General Queue.', time: '5h ago', type: 'info' },
    { id: '3', title: 'Payment Successful', message: 'Your payment of $199.00 was processed successfully.', time: '1d ago', type: 'success' },
];

export default function NotificationsScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="chevron-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
            </View>

            <FlatList 
                data={MOCK_NOTIFICATIONS}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <View style={styles.notifCard}>
                        <View style={[styles.iconBox, { backgroundColor: item.type === 'success' ? '#ECFDF5' : '#EEF2FF' }]}>
                            <Ionicons 
                                name={item.type === 'success' ? 'checkmark-circle' : 'notifications'} 
                                size={20} 
                                color={item.type === 'success' ? '#059669' : COLORS.primary} 
                            />
                        </View>
                        <View style={styles.notifContent}>
                            <View style={styles.notifHeader}>
                                <Text style={styles.notifTitle}>{item.title}</Text>
                                <Text style={styles.notifTime}>{item.time}</Text>
                            </View>
                            <Text style={styles.notifMsg}>{item.message}</Text>
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Ionicons name="notifications-off-outline" size={64} color={COLORS.border} />
                        <Text style={styles.emptyText}>No notifications yet</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        gap: 16,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.small,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    list: {
        padding: 20,
    },
    notifCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        gap: 12,
        ...SHADOWS.small,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    notifContent: {
        flex: 1,
    },
    notifHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    notifTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    notifTime: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    notifMsg: {
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 18,
    },
    empty: {
        marginTop: 100,
        alignItems: 'center',
        opacity: 0.5,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 16,
        color: COLORS.textSecondary,
    },
});
