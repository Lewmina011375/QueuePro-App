import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SHADOWS } from '../../theme/colors';
import api from '../../services/api';
import { ChevronLeft, Info, Calendar, Users, Clock, CreditCard, Wallet, Banknote, CheckCircle } from 'lucide-react-native';

const CenterDetailsScreen = () => {
    const router = useRouter();
    const { centerId } = useLocalSearchParams();
    const [center, setCenter] = useState(null);
    const [queues, setQueues] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Booking states
    const [bookingModalVisible, setBookingModalVisible] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('visa');
    const [bookingSuccess, setBookingSuccess] = useState(false);
    const [processing, setProcessing] = useState(false);
    
    // Card states
    const [cardDetails, setCardDetails] = useState({
        holder: '',
        number: '',
        expiry: '',
        cvv: ''
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [centerRes, queuesRes] = await Promise.all([
                    api.get(`/centers/${centerId}`),
                    api.get(`/queues/center/${centerId}`)
                ]);
                setCenter(centerRes.data);
                setQueues(queuesRes.data);
                setLoading(false);
            } catch (error) {
                console.log(error);
                Alert.alert('Error', 'Failed to load details');
                setLoading(false);
            }
        };
        fetchData();
    }, [centerId]);

    const handleJoinQueue = async (queueId) => {
        try {
            const res = await api.post('/participations/join', { queueId });
            Alert.alert('Success', `Joined queue! Your token number is ${res.data.tokenNumber}`);
            router.push('/queue-tracking');
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to join queue');
        }
    };

    const handleConfirmBooking = async () => {
        // Validation for Card Details
        if (paymentMethod === 'visa' || paymentMethod === 'mastercard') {
            if (!cardDetails.holder || !cardDetails.number || !cardDetails.expiry || !cardDetails.cvv) {
                Alert.alert('Missing Details', 'Please fill in all card details.');
                return;
            }
            if (cardDetails.number.length < 16) {
                Alert.alert('Invalid Card', 'Card number must be 16 digits.');
                return;
            }
        }

        try {
            setProcessing(true);
            
            // 1. Process Payment (Simulated)
            const paymentRes = await api.post('/payments', {
                amount: 199,
                type: 'Appointment',
                method: paymentMethod
            });

            if (!paymentRes.data) throw new Error('Payment failed');

            // 2. Create Appointment
            // We'll use today's date and a default slot if not specified
            const today = new Date().toISOString().split('T')[0];
            const res = await api.post('/appointments', { 
                centerId,
                date: today,
                timeSlot: 'Standard Slot'
            });
            
            setBookingSuccess(true);
            setProcessing(false);
            
            setTimeout(() => {
                setBookingModalVisible(false);
                setBookingSuccess(false);
                router.push('/queue-tracking');
            }, 2000);

        } catch (error) {
            setProcessing(false);
            console.log('Booking Error:', error);
            Alert.alert('Booking Failed', error.response?.data?.message || 'Something went wrong');
        }
    };

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={COLORS.primary} size="large" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <ChevronLeft color={COLORS.text} size={28} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Details</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.hero}>
                    <Text style={styles.name}>{center?.name}</Text>
                    <Text style={styles.loc}>{center?.location}</Text>
                    <View style={styles.infoRow}>
                        <Info size={16} color={COLORS.textSecondary} />
                        <Text style={styles.infoText}>{center?.contact}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Queues</Text>
                    {queues.length === 0 ? (
                        <Text style={styles.emptyText}>No active queues at this center.</Text>
                    ) : (
                        queues.map((q) => (
                            <View key={q._id} style={styles.queueCard}>
                                <View style={styles.queueInfo}>
                                    <Text style={styles.queueName}>{q.name}</Text>
                                    <View style={styles.queueStats}>
                                        <View style={styles.statItem}>
                                            <Users size={14} color={COLORS.textSecondary} />
                                            <Text style={styles.statText}>Serving: {q.currentToken}</Text>
                                        </View>
                                        <View style={styles.statItem}>
                                            <Clock size={14} color={COLORS.textSecondary} />
                                            <Text style={styles.statText}>Total: {q.issuedTokens}</Text>
                                        </View>
                                    </View>
                                </View>
                                <TouchableOpacity 
                                    style={[styles.joinBtn, q.status === 'Closed' && styles.disabledBtn]}
                                    onPress={() => handleJoinQueue(q._id)}
                                    disabled={q.status === 'Closed'}
                                >
                                    <Text style={styles.joinBtnText}>{q.status === 'Closed' ? 'Closed' : 'Join'}</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    )}
                </View>

                <View style={[styles.section, { marginBottom: 40 }]}>
                    <Text style={styles.sectionTitle}>Appointments</Text>
                    <TouchableOpacity 
                        style={styles.bookBtn}
                        onPress={() => setBookingModalVisible(true)}
                    >
                        <Calendar color="#fff" size={20} />
                        <Text style={styles.bookBtnText}>Book Appointment</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Modal
                visible={bookingModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setBookingModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {bookingSuccess ? (
                            <View style={styles.successView}>
                                <CheckCircle color={COLORS.success} size={80} />
                                <Text style={styles.successTitle}>Booking Successful!</Text>
                                <Text style={styles.successSub}>Redirecting to live tracking...</Text>
                            </View>
                        ) : (
                            <>
                                <Text style={styles.modalTitle}>Confirm Booking</Text>
                                <View style={styles.paymentSection}>
                                    <Text style={styles.paymentLabel}>Choose Payment Method</Text>
                                    <View style={styles.paymentOptions}>
                                        {[
                                            { id: 'visa', name: 'Visa', icon: CreditCard },
                                            { id: 'mastercard', name: 'Mastercard', icon: CreditCard },
                                            { id: 'wallet', name: 'Wallet', icon: Wallet },
                                            { id: 'cash', name: 'Cash', icon: Banknote },
                                        ].map((method) => (
                                            <TouchableOpacity
                                                key={method.id}
                                                style={[
                                                    styles.paymentOption,
                                                    paymentMethod === method.id && styles.paymentOptionSelected
                                                ]}
                                                onPress={() => setPaymentMethod(method.id)}
                                            >
                                                <method.icon 
                                                    size={24} 
                                                    color={paymentMethod === method.id ? COLORS.primary : COLORS.textSecondary} 
                                                />
                                                <Text style={[
                                                    styles.paymentOptionText,
                                                    paymentMethod === method.id && styles.paymentOptionTextSelected
                                                ]}>{method.name}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>

                                <View style={styles.priceSummary}>
                                    <Text style={styles.priceLabel}>Consultation Fee</Text>
                                    <Text style={styles.priceValue}>$199.00</Text>
                                </View>

                                {(paymentMethod === 'visa' || paymentMethod === 'mastercard') && (
                                    <View style={styles.cardForm}>
                                        <Text style={styles.paymentLabel}>Card Details</Text>
                                        <TextInput 
                                            style={styles.cardInput}
                                            placeholder="Card Holder Name"
                                            value={cardDetails.holder}
                                            onChangeText={(t) => setCardDetails({...cardDetails, holder: t})}
                                        />
                                        <TextInput 
                                            style={styles.cardInput}
                                            placeholder="Card Number (16 digits)"
                                            keyboardType="numeric"
                                            maxLength={16}
                                            value={cardDetails.number}
                                            onChangeText={(t) => setCardDetails({...cardDetails, number: t})}
                                        />
                                        <View style={styles.row}>
                                            <TextInput 
                                                style={[styles.cardInput, { flex: 1 }]}
                                                placeholder="MM/YY"
                                                maxLength={5}
                                                value={cardDetails.expiry}
                                                onChangeText={(t) => setCardDetails({...cardDetails, expiry: t})}
                                            />
                                            <TextInput 
                                                style={[styles.cardInput, { flex: 1 }]}
                                                placeholder="CVV"
                                                keyboardType="numeric"
                                                secureTextEntry
                                                maxLength={3}
                                                value={cardDetails.cvv}
                                                onChangeText={(t) => setCardDetails({...cardDetails, cvv: t})}
                                            />
                                        </View>
                                    </View>
                                )}

                                <TouchableOpacity 
                                    style={styles.confirmBtn}
                                    onPress={handleConfirmBooking}
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <Text style={styles.confirmBtnText}>Pay & Confirm Booking</Text>
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity 
                                    style={styles.cancelLink}
                                    onPress={() => setBookingModalVisible(false)}
                                    disabled={processing}
                                >
                                    <Text style={styles.cancelLinkText}>Cancel</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: COLORS.surface,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    hero: {
        backgroundColor: COLORS.surface,
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    loc: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
        gap: 8,
    },
    infoText: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
    section: {
        marginTop: 24,
        paddingHorizontal: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 16,
    },
    queueCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        ...SHADOWS.small,
    },
    queueInfo: {
        flex: 1,
    },
    queueName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    queueStats: {
        flexDirection: 'row',
        gap: 16,
        marginTop: 8,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    joinBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 10,
    },
    disabledBtn: {
        backgroundColor: COLORS.border,
    },
    joinBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    bookBtn: {
        backgroundColor: COLORS.secondary,
        padding: 16,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        ...SHADOWS.medium,
    },
    bookBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyText: {
        color: COLORS.textSecondary,
        fontStyle: 'italic',
    },
    // Modal Styles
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
        minHeight: 400,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 24,
        textAlign: 'center',
    },
    paymentSection: {
        marginBottom: 24,
    },
    paymentLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.textSecondary,
        marginBottom: 16,
        textTransform: 'uppercase',
    },
    paymentOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        width: '48%',
        gap: 8,
    },
    paymentOptionSelected: {
        borderColor: COLORS.primary,
        backgroundColor: '#EEF2FF',
    },
    paymentOptionText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    paymentOptionTextSelected: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    priceSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 32,
    },
    priceLabel: {
        fontSize: 16,
        color: COLORS.text,
    },
    priceValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    confirmBtn: {
        backgroundColor: COLORS.primary,
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        ...SHADOWS.medium,
    },
    confirmBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelLink: {
        marginTop: 16,
        alignItems: 'center',
    },
    cancelLinkText: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
    successView: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginTop: 24,
    },
    successSub: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginTop: 8,
    },
    // Card Form Styles
    cardForm: {
        marginTop: 8,
        marginBottom: 24,
    },
    cardInput: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        fontSize: 14,
        color: COLORS.text,
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    }
});

export default CenterDetailsScreen;
