import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, TouchableOpacity, Alert, ScrollView, Modal } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { io as socketIO } from 'socket.io-client';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { COLORS, SHADOWS } from '../../theme/colors';
import api from '../../services/api';
import { RefreshCcw, LogOut, Users, Timer, Calendar, Clock } from 'lucide-react-native';

const getSocketUrl = () => {
    if (Platform.OS === 'web') return 'http://localhost:5000';
    const host =
        Constants.expoConfig?.hostUri?.split(':')[0] ??
        Constants.manifest?.debuggerHost?.split(':')[0] ??
        'localhost';
    return `http://${host}:5000`;
};

const QueueTrackingScreen = () => {
    const router = useRouter();
    const [participation, setParticipation] = useState(null);
    const [servingToken, setServingToken] = useState(0);
    const [loading, setLoading] = useState(true);
    const [appointments, setAppointments] = useState([]);
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [centerQueues, setCenterQueues] = useState([]);
    const [trackingModalVisible, setTrackingModalVisible] = useState(false);

    const fetchStatus = async () => {
        try {
            setLoading(true);
            const [participationRes, appointmentsRes] = await Promise.all([
                api.get('/participations/my-status').catch(() => ({ data: null })),
                api.get('/appointments/my-appointments').catch(() => ({ data: [] }))
            ]);

            setParticipation(participationRes.data);
            setAppointments(appointmentsRes.data);

            if (participationRes.data) {
                setServingToken(participationRes.data.queueId.currentToken);
                // Socket setup for live updates
                const socket = socketIO(getSocketUrl());
                socket.emit('joinQueueRoom', participationRes.data.queueId._id);
                socket.on('queueUpdate', (data) => {
                    setServingToken(data.currentToken);
                });
                return () => {
                    socket.emit('leaveQueueRoom', participationRes.data.queueId._id);
                    socket.disconnect();
                };
            }
            setLoading(false);
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    };

    const handleViewLiveTracking = async (appt) => {
        try {
            setSelectedAppt(appt);
            const res = await api.get(`/queues/center/${appt.centerId._id}`);
            setCenterQueues(res.data);
            setTrackingModalVisible(true);
        } catch (error) {
            Alert.alert('Error', 'Could not load live tracking data');
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    const handleCancel = async () => {
        Alert.alert(
            'Leave Queue',
            'Are you sure you want to leave this queue?',
            [
                { text: 'No' },
                { 
                    text: 'Yes', 
                    onPress: async () => {
                        try {
                            await api.put(`/participations/${participation._id}/cancel`);
                            setParticipation(null);
                            router.replace('/(tabs)');
                        } catch (_err) {
                            Alert.alert('Error', 'Failed to cancel');
                        }
                    }
                }
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={COLORS.primary} size="large" />
            </View>
        );
    }

    if (!participation) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>My Active Items</Text>
                    <TouchableOpacity onPress={() => fetchStatus()}>
                        <RefreshCcw color={COLORS.primary} size={24} />
                    </TouchableOpacity>
                </View>

                {appointments.length > 0 ? (
                    <ScrollView style={styles.content}>
                        <Text style={styles.sectionTitle}>Confirmed Appointments</Text>
                        {appointments.map((appt) => (
                            <TouchableOpacity 
                                key={appt._id} 
                                style={styles.apptCard}
                                onPress={() => handleViewLiveTracking(appt)}
                            >
                                <View style={styles.apptHeader}>
                                    <Text style={styles.centerName}>{appt.centerId?.name}</Text>
                                    <View style={[styles.statusBadge, { backgroundColor: '#DBEAFE' }]}>
                                        <Text style={[styles.statusText, { color: '#1E40AF' }]}>{appt.status}</Text>
                                    </View>
                                </View>
                                <View style={styles.apptDetails}>
                                    <View style={styles.apptInfo}>
                                        <Calendar size={16} color={COLORS.textSecondary} />
                                        <Text style={styles.apptInfoText}>{new Date(appt.date).toLocaleDateString()}</Text>
                                    </View>
                                    <View style={styles.apptInfo}>
                                        <Clock size={16} color={COLORS.textSecondary} />
                                        <Text style={styles.apptInfoText}>{appt.timeSlot}</Text>
                                    </View>
                                </View>
                                <View style={styles.liveIndicator}>
                                    <View style={styles.pulseDot} />
                                    <Text style={styles.liveText}>Click for Live Tracking</Text>
                                </View>
                                <Text style={styles.apptNote}>Please arrive 10 minutes early.</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                ) : (
                    <View style={styles.emptyView}>
                        <Text style={styles.emptyTitle}>No Active Queue</Text>
                        <Text style={styles.emptySub}>You are not in any queue right now.</Text>
                        <TouchableOpacity 
                            style={styles.discoverBtn}
                            onPress={() => router.replace('/(tabs)')}
                        >
                            <Text style={styles.discoverBtnText}>Join a Queue</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <Modal
                    visible={trackingModalVisible}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setTrackingModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Live Center Tracking</Text>
                            <Text style={styles.centerSub}>{selectedAppt?.centerId?.name}</Text>
                            
                            <View style={styles.trackInfo}>
                                <Text style={styles.trackLabel}>Your Slot:</Text>
                                <Text style={styles.trackVal}>{selectedAppt?.timeSlot}</Text>
                            </View>

                            <View style={styles.divider} />
                            
                            <Text style={styles.trackLabel}>Center Progress:</Text>
                            {centerQueues.length === 0 ? (
                                <Text style={styles.emptyText}>No active queues to track.</Text>
                            ) : (
                                centerQueues.map((q) => (
                                    <View key={q._id} style={styles.miniQueueCard}>
                                        <Text style={styles.miniQueueName}>{q.name}</Text>
                                        <Text style={styles.miniQueueStatus}>Now Serving: <Text style={{color: COLORS.primary}}>{q.currentToken}</Text></Text>
                                    </View>
                                ))
                            )}

                            <TouchableOpacity 
                                style={styles.closeBtn}
                                onPress={() => setTrackingModalVisible(false)}
                            >
                                <Text style={styles.closeBtnText}>Close Window</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        );
    }

    const position = participation.tokenNumber - servingToken;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Live Tracking</Text>
                <TouchableOpacity onPress={() => fetchStatus()}>
                    <RefreshCcw color={COLORS.primary} size={24} />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <View style={styles.centerInfo}>
                    <Text style={styles.centerName}>{participation.queueId.centerId.name}</Text>
                    <Text style={styles.queueName}>{participation.queueId.name}</Text>
                    <View style={styles.queueIdBadge}>
                        <Text style={styles.queueIdText}>ID: {participation._id.toString().slice(-8).toUpperCase()}</Text>
                    </View>
                </View>

                <View style={styles.tokenSection}>
                    <View style={styles.tokenCard}>
                        <Text style={styles.tokenLabel}>Your Token</Text>
                        <Text style={styles.tokenNumber}>{participation.tokenNumber}</Text>
                    </View>
                    <View style={styles.tokenCard}>
                        <Text style={styles.tokenLabel}>Now Serving</Text>
                        <Text style={[styles.tokenNumber, { color: COLORS.accent }]}>{servingToken}</Text>
                    </View>
                </View>

                <View style={styles.statusDisplay}>
                    <View style={[styles.statusCircle, { borderColor: position === 0 ? COLORS.success : COLORS.primary }]}>
                        <Text style={styles.positionText}>{position === 0 ? 'GO!' : position}</Text>
                        <Text style={styles.positionSub}>{position === 0 ? "You're next" : 'people ahead'}</Text>
                    </View>
                </View>

                <View style={styles.detailsList}>
                    <View style={styles.detailItem}>
                        <Users size={20} color={COLORS.textSecondary} />
                        <View style={styles.detailTextCol}>
                            <Text style={styles.detailVal}>{position}</Text>
                            <Text style={styles.detailLabel}>Position in Queue</Text>
                        </View>
                    </View>
                    <View style={styles.detailItem}>
                        <Timer size={20} color={COLORS.textSecondary} />
                        <View style={styles.detailTextCol}>
                            <Text style={styles.detailVal}>{position * 5} mins</Text>
                            <Text style={styles.detailLabel}>Est. Waiting Time</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                    <LogOut size={20} color="#E11D48" />
                    <Text style={styles.cancelBtnText}>Leave Queue</Text>
                </TouchableOpacity>
            </View>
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
        padding: 24,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
    },
    centerInfo: {
        alignItems: 'center',
        marginBottom: 32,
    },
    centerName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    queueName: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
    queueIdBadge: {
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        marginTop: 10,
    },
    queueIdText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontFamily: 'monospace',
        fontWeight: 'bold',
    },
    tokenSection: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 32,
    },
    tokenCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        padding: 16,
        alignItems: 'center',
        ...SHADOWS.small,
    },
    tokenLabel: {
        fontSize: 12,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    tokenNumber: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginTop: 8,
    },
    statusDisplay: {
        alignItems: 'center',
        marginBottom: 32,
    },
    statusCircle: {
        width: 180,
        height: 180,
        borderRadius: 90,
        borderWidth: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        ...SHADOWS.medium,
    },
    positionText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    positionSub: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    detailsList: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        padding: 16,
        ...SHADOWS.small,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 16,
    },
    detailTextCol: {
        flex: 1,
    },
    detailVal: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    detailLabel: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    cancelBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 32,
        padding: 16,
        gap: 8,
    },
    cancelBtnText: {
        color: '#E11D48',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // Appointment Styles
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 16,
    },
    apptCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        ...SHADOWS.small,
    },
    apptHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    apptDetails: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 12,
    },
    apptInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    apptInfoText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    apptNote: {
        fontSize: 12,
        color: COLORS.primary,
        fontStyle: 'italic',
        marginTop: 8,
    },
    emptyView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    emptySub: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginTop: 8,
        textAlign: 'center',
    },
    discoverBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 16,
        marginTop: 24,
        ...SHADOWS.small,
    },
    discoverBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // New Modal & Indicator Styles
    liveIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
        marginBottom: 8,
        gap: 6,
    },
    pulseDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.success,
    },
    liveText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: COLORS.success,
        textTransform: 'uppercase',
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
        minHeight: 450,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
    },
    centerSub: {
        fontSize: 16,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginTop: 4,
        marginBottom: 24,
    },
    trackInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    trackLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
    },
    trackVal: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 16,
    },
    miniQueueCard: {
        backgroundColor: '#F9FAFB',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },
    miniQueueName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    miniQueueStatus: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
    closeBtn: {
        backgroundColor: COLORS.primary,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 24,
    },
    closeBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    emptyText: {
        color: COLORS.textSecondary,
        fontStyle: 'italic',
        marginTop: 8,
    }
});

export default QueueTrackingScreen;
