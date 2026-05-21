import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, ActivityIndicator, ScrollView, Modal, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '@/src/theme/colors';
import api from '@/src/services/api';

export default function MyWalletScreen() {
    const router = useRouter();
    const [payments, setPayments] = useState([]);
    const [methods, setMethods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [newCard, setNewCard] = useState({
        type: 'Visa',
        cardHolder: '',
        number: '',
        expiry: ''
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [payRes, methodRes] = await Promise.all([
                api.get('/payments/my-payments'),
                api.get('/payments/methods')
            ]);
            setPayments(payRes.data);
            setMethods(methodRes.data);
            setLoading(false);
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddMethod = async () => {
        if (!newCard.cardHolder || !newCard.number || !newCard.expiry) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }
        try {
            const last4 = newCard.number.slice(-4);
            await api.post('/payments/methods', {
                ...newCard,
                last4
            });
            Alert.alert('Success', 'Card added successfully');
            setModalVisible(false);
            setNewCard({ type: 'Visa', cardHolder: '', number: '', expiry: '' });
            fetchData();
        } catch (error) {
            Alert.alert('Error', 'Failed to add card');
        }
    };

    const totalSpent = payments.reduce((acc, curr) => acc + curr.amount, 0);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="chevron-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Wallet</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.balanceCard}>
                    <Text style={styles.balanceLabel}>Total Expenditure</Text>
                    <Text style={styles.balanceVal}>${totalSpent.toFixed(2)}</Text>
                    <View style={styles.balanceFooter}>
                        <View style={styles.stat}>
                            <Text style={styles.statLabel}>Transactions</Text>
                            <Text style={styles.statVal}>{payments.length}</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.stat}>
                            <Text style={styles.statLabel}>Status</Text>
                            <Text style={[styles.statVal, { color: '#059669' }]}>Active</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.methodsSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Saved Methods</Text>
                        <TouchableOpacity onPress={() => setModalVisible(true)}>
                            <Text style={styles.addText}>+ Add New</Text>
                        </TouchableOpacity>
                    </View>
                    {methods.length === 0 ? (
                        <Text style={[styles.emptyText, { marginHorizontal: 20 }]}>No cards saved yet</Text>
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.methodsList}>
                            {methods.map((m) => (
                                <View key={m._id} style={styles.cardItem}>
                                    <View style={styles.cardHeader}>
                                        <Ionicons name="card" size={20} color="#fff" />
                                        <Text style={styles.cardType}>{m.type}</Text>
                                    </View>
                                    <Text style={styles.cardNumber}>**** **** **** {m.last4}</Text>
                                    <View style={styles.cardFooter}>
                                        <Text style={styles.cardHolder}>{m.cardHolder}</Text>
                                        <Text style={styles.cardExpiry}>{m.expiry}</Text>
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    )}
                </View>

                <View style={styles.historySection}>
                    <Text style={styles.sectionTitle}>Transaction History</Text>
                    {loading ? (
                        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
                    ) : (
                        <View style={{ paddingHorizontal: 20 }}>
                            {payments.map((item) => (
                                <View key={item._id} style={styles.txCard}>
                                    <View style={styles.txIcon}>
                                        <Ionicons name="card" size={20} color={COLORS.primary} />
                                    </View>
                                    <View style={styles.txInfo}>
                                        <Text style={styles.txTitle}>{item.type}</Text>
                                        <Text style={styles.txDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                                    </View>
                                    <View style={styles.txAmountCol}>
                                        <Text style={styles.txAmount}>-${item.amount.toFixed(2)}</Text>
                                        <Text style={[styles.txStatus, { color: '#059669' }]}>{item.status}</Text>
                                    </View>
                                </View>
                            ))}
                            {payments.length === 0 && (
                                <View style={styles.empty}>
                                    <Text style={styles.emptyText}>No transactions found</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>
                <View style={{ height: 40 }} />
            </ScrollView>

            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add New Card</Text>
                        
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Card Type</Text>
                            <View style={styles.typeRow}>
                                {['Visa', 'Mastercard'].map((t) => (
                                    <TouchableOpacity 
                                        key={t} 
                                        style={[styles.typeBtn, newCard.type === t && styles.typeBtnActive]}
                                        onPress={() => setNewCard({...newCard, type: t})}
                                    >
                                        <Text style={[styles.typeBtnText, newCard.type === t && styles.typeBtnTextActive]}>{t}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Card Holder Name</Text>
                            <TextInput 
                                style={styles.input}
                                value={newCard.cardHolder}
                                onChangeText={(t) => setNewCard({...newCard, cardHolder: t})}
                                placeholder="John Doe"
                                placeholderTextColor="#999"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Card Number</Text>
                            <TextInput 
                                style={styles.input}
                                value={newCard.number}
                                onChangeText={(t) => setNewCard({...newCard, number: t})}
                                placeholder="1234 5678 9101 1121"
                                placeholderTextColor="#999"
                                keyboardType="numeric"
                                maxLength={16}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Expiry Date (MM/YY)</Text>
                            <TextInput 
                                style={styles.input}
                                value={newCard.expiry}
                                onChangeText={(t) => setNewCard({...newCard, expiry: t})}
                                placeholder="12/25"
                                placeholderTextColor="#999"
                                maxLength={5}
                            />
                        </View>

                        <TouchableOpacity style={styles.addBtn} onPress={handleAddMethod}>
                            <Text style={styles.addBtnText}>Save Card</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
    balanceCard: {
        backgroundColor: COLORS.primary,
        margin: 20,
        borderRadius: 24,
        padding: 24,
        ...SHADOWS.medium,
    },
    balanceLabel: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    balanceVal: {
        color: '#fff',
        fontSize: 36,
        fontWeight: '800',
        marginTop: 8,
    },
    balanceFooter: {
        flexDirection: 'row',
        marginTop: 24,
        paddingTop: 24,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
    },
    stat: {
        flex: 1,
    },
    statLabel: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    statVal: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 2,
    },
    divider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginHorizontal: 20,
    },
    methodsSection: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    addText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    methodsList: {
        paddingHorizontal: 20,
        gap: 16,
    },
    cardItem: {
        width: 260,
        height: 150,
        backgroundColor: '#1E293B',
        borderRadius: 20,
        padding: 20,
        justifyContent: 'space-between',
        ...SHADOWS.small,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardType: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    cardNumber: {
        color: '#fff',
        fontSize: 18,
        letterSpacing: 2,
        marginTop: 10,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardHolder: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 12,
        textTransform: 'uppercase',
    },
    cardExpiry: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 12,
    },
    historySection: {
        flex: 1,
    },
    txCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
        gap: 12,
        ...SHADOWS.small,
    },
    txIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#EEF2FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    txInfo: {
        flex: 1,
    },
    txTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    txDate: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    txAmountCol: {
        alignItems: 'flex-end',
    },
    txAmount: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#E11D48',
    },
    txStatus: {
        fontSize: 11,
        fontWeight: '800',
        marginTop: 2,
        textTransform: 'uppercase',
    },
    empty: {
        alignItems: 'center',
        marginTop: 40,
    },
    emptyText: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 32,
        maxHeight: '90%',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.textSecondary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 16,
        fontSize: 15,
        color: COLORS.text,
    },
    typeRow: {
        flexDirection: 'row',
        gap: 12,
    },
    typeBtn: {
        flex: 1,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    typeBtnActive: {
        borderColor: COLORS.primary,
        backgroundColor: '#EEF2FF',
    },
    typeBtnText: {
        fontWeight: 'bold',
        color: COLORS.textSecondary,
    },
    typeBtnTextActive: {
        color: COLORS.primary,
    },
    addBtn: {
        backgroundColor: COLORS.primary,
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 24,
        ...SHADOWS.small,
    },
    addBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    cancelBtn: {
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    cancelBtnText: {
        color: COLORS.textSecondary,
        fontWeight: 'bold',
    }
});

