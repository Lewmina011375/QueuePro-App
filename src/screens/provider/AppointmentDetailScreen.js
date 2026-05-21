import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getProviderAppointments, updateAppointmentStatus, deleteAppointment } from '../../services/providerApi';

export default function AppointmentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const fetchAppointment = async () => {
    setLoading(true);
    const result = await getProviderAppointments();
    if (result.success) {
      const appt = result.appointments.find(a => a._id === id);
      setAppointment(appt);
    }
    setLoading(false);
  };

  const handleStatusChange = (newStatus) => {
    Alert.alert(
      'Update Status',
      `Change status to ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: async () => {
            const result = await updateAppointmentStatus(id, newStatus);
            if (result.success) {
              setAppointment({ ...appointment, status: newStatus });
              Alert.alert('Success', 'Appointment status updated');
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Appointment',
      'Are you sure you want to delete this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteAppointment(id);
            if (result.success) {
              Alert.alert('Success', 'Appointment deleted');
              router.back();
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  const getStatusActions = () => {
    const actions = [];
    if (appointment.status === 'pending') {
      actions.push(
        { label: 'Accept', status: 'confirmed', color: '#10B981' },
        { label: 'Reject', status: 'cancelled', color: '#EF4444' }
      );
    } else if (appointment.status === 'confirmed') {
      actions.push({ label: 'Mark Complete', status: 'completed', color: '#6366F1' });
    }
    return actions;
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (!appointment) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Appointment not found</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Appointment Details</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Ionicons name="trash" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <Text style={styles.serviceName}>{appointment.serviceName}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
              <Text style={styles.statusText}>{appointment.status}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={20} color="#6B7280" />
            <Text style={styles.detailText}>{appointment.customerName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="mail-outline" size={20} color="#6B7280" />
            <Text style={styles.detailText}>{appointment.customerEmail}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={20} color="#6B7280" />
            <Text style={styles.detailText}>{appointment.customerPhone}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            <Text style={styles.detailText}>
              {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={20} color="#6B7280" />
            <Text style={styles.detailText}>{appointment.duration} minutes</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={20} color="#6B7280" />
            <Text style={styles.detailPrice}>${appointment.price}</Text>
          </View>

          {appointment.notes && (
            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Notes:</Text>
              <Text style={styles.notesText}>{appointment.notes}</Text>
            </View>
          )}
        </View>

        <View style={styles.actionsContainer}>
          {getStatusActions().map(action => (
            <TouchableOpacity
              key={action.status}
              style={[styles.actionBtn, { backgroundColor: action.color }]}
              onPress={() => handleStatusChange(action.status)}
            >
              <Text style={styles.actionBtnText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const getStatusColor = (status) => {
  switch (status) {
    case 'pending': return '#F59E0B';
    case 'confirmed': return '#10B981';
    case 'cancelled': return '#EF4444';
    case 'completed': return '#6366F1';
    default: return '#6B7280';
  }
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  content: { padding: 20 },
  detailCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  serviceName: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  statusText: { fontSize: 14, color: '#fff', fontWeight: 'bold' },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  detailText: { fontSize: 16, color: '#6B7280', marginLeft: 10 },
  detailPrice: { fontSize: 18, color: '#10B981', fontWeight: 'bold', marginLeft: 10 },
  notesSection: { marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  notesLabel: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 5 },
  notesText: { fontSize: 16, color: '#6B7280', lineHeight: 22 },
  actionsContainer: { marginTop: 20 },
  actionBtn: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  actionBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  errorText: { fontSize: 18, color: '#EF4444', marginBottom: 20 },
  backBtn: {
    backgroundColor: '#6366F1',
    padding: 10,
    borderRadius: 8,
  },
  backBtnText: { color: '#fff', fontSize: 16 },
});