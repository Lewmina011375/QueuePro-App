import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getProviderAppointments, updateAppointmentStatus, deleteAppointment } from '../../services/providerApi';

export default function AppointmentListScreen() {
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    const result = await getProviderAppointments();
    if (result.success) {
      setAppointments(result.appointments);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAppointments();
    setRefreshing(false);
  };

  const handleStatusChange = (appointment, newStatus) => {
    Alert.alert(
      'Update Status',
      `Change status to ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: async () => {
            const result = await updateAppointmentStatus(appointment._id, newStatus);
            if (result.success) {
              setAppointments(appointments.map(appt =>
                appt._id === appointment._id ? { ...appt, status: newStatus } : appt
              ));
              Alert.alert('Success', 'Appointment status updated');
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  const handleDelete = (appointment) => {
    Alert.alert(
      'Delete Appointment',
      'Are you sure you want to delete this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteAppointment(appointment._id);
            if (result.success) {
              setAppointments(appointments.filter(appt => appt._id !== appointment._id));
              Alert.alert('Success', 'Appointment deleted');
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  const getStatusActions = (appointment) => {
    const actions = [];
    if (appointment.status === 'pending') {
      actions.push(
        { label: 'Accept', status: 'confirmed', color: '#10B981' },
        { label: 'Reject', status: 'cancelled', color: '#EF4444' }
      );
    } else if (appointment.status === 'confirmed') {
      actions.push({ label: 'Complete', status: 'completed', color: '#6366F1' });
    }
    return actions;
  };

  const renderAppointment = ({ item }) => (
    <View style={styles.appointmentCard}>
      <TouchableOpacity
        style={styles.appointmentContent}
        onPress={() => router.push(`/(provider)/appointment/${item._id}`)}
      >
        <View style={styles.appointmentHeader}>
          <Text style={styles.serviceName}>{item.serviceName}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.customerName}>{item.customerName}</Text>
        <Text style={styles.appointmentDate}>
          {new Date(item.date).toLocaleDateString()} at {item.time}
        </Text>
        <Text style={styles.appointmentPrice}>${item.price}</Text>
      </TouchableOpacity>

      <View style={styles.appointmentActions}>
        {getStatusActions(item).map(action => (
          <TouchableOpacity
            key={action.status}
            style={[styles.actionBtn, { backgroundColor: action.color }]}
            onPress={() => handleStatusChange(item, action.status)}
          >
            <Text style={styles.actionBtnText}>{action.label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#6B7280' }]}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={64} color="#9CA3AF" />
      <Text style={styles.emptyText}>No appointments yet</Text>
      <Text style={styles.emptySubtext}>Appointments will appear here once customers book your services</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Appointments</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={appointments}
        renderItem={renderAppointment}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={renderEmpty}
      />
    </View>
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
  listContainer: { padding: 20 },
  appointmentCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appointmentContent: { marginBottom: 15 },
  appointmentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  serviceName: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
  statusText: { fontSize: 12, color: '#fff', fontWeight: 'bold' },
  customerName: { fontSize: 16, color: '#6B7280', marginBottom: 5 },
  appointmentDate: { fontSize: 14, color: '#9CA3AF', marginBottom: 5 },
  appointmentPrice: { fontSize: 16, color: '#10B981', fontWeight: 'bold' },
  appointmentActions: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: {
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 2,
  },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 18, color: '#6B7280', marginTop: 20 },
  emptySubtext: { fontSize: 14, color: '#9CA3AF', marginTop: 5, textAlign: 'center' },
});