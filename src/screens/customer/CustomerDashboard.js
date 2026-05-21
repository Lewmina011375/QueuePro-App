import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { AuthContext } from '../../contexts/AuthContext';
import { COLORS, SHADOWS } from '../../theme/colors';
import api from '../../services/api';
import { MapPin, Search, ChevronRight } from 'lucide-react-native';

const CustomerDashboard = () => {
    const router = useRouter();
    const { userInfo, logout } = useContext(AuthContext);
    const [centers, setCenters] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCenters = async () => {
        try {
            setLoading(true);
            const res = await api.get('/centers');
            setCenters(res.data);
            setLoading(false);
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchCenters();
        }, [])
    );

    const renderCenter = ({ item }) => (
        <TouchableOpacity 
            style={styles.card}
            onPress={() => router.push({ pathname: '/center-details', params: { centerId: item._id } })}
        >
            <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                    <MapPin color={COLORS.primary} size={24} />
                </View>
                <View style={styles.cardText}>
                    <Text style={styles.centerName}>{item.name}</Text>
                    <Text style={styles.centerLoc}>{item.location}</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{item.type || 'Service'}</Text>
                    </View>
                </View>
                <ChevronRight color={COLORS.border} size={20} />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcome}>Hello,</Text>
                    <Text style={styles.userName}>{userInfo?.name || 'User'}</Text>
                </View>
                <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.searchBar}>
                <Search color={COLORS.textSecondary} size={20} />
                <Text style={styles.searchPlaceholder}>Search service centers...</Text>
            </View>

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Available Centers</Text>
                {loading ? (
                    <ActivityIndicator color={COLORS.primary} size="large" style={{ marginTop: 50 }} />
                ) : (
                    <FlatList
                        data={centers}
                        keyExtractor={(item) => item._id}
                        renderItem={renderCenter}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 20 }}
                        ListEmptyComponent={
                            <View style={styles.empty}>
                                <Text style={styles.emptyText}>No service centers found.</Text>
                            </View>
                        }
                    />
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
    },
    welcome: {
        fontSize: 16,
        color: COLORS.textSecondary,
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    logoutBtn: {
        backgroundColor: '#FFE4E6',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    logoutText: {
        color: '#E11D48',
        fontWeight: '600',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        marginHorizontal: 24,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    searchPlaceholder: {
        color: COLORS.textSecondary,
        marginLeft: 8,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        marginTop: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 16,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        marginBottom: 16,
        ...SHADOWS.small,
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardText: {
        flex: 1,
        marginLeft: 16,
    },
    centerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    centerLoc: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    badge: {
        alignSelf: 'flex-start',
        backgroundColor: '#ECFDF5',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 8,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#059669',
        textTransform: 'uppercase',
    },
    empty: {
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        color: COLORS.textSecondary,
    }
});

export default CustomerDashboard;
