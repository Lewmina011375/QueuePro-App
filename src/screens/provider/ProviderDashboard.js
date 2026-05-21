import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../contexts/AuthContext';
import { getProviderAppointments, getProviderReviews } from '../../services/providerApi';

export default function ProviderDashboard() {
  const router = useRouter();
  const { logout, userInfo } = useContext(AuthContext);

  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const [apptRes, reviewRes] = await Promise.all([
      getProviderAppointments(),
      getProviderReviews(),
    ]);

    if (apptRes.success) setAppointments(apptRes.appointments);
    if (reviewRes.success) setReviews(reviewRes.reviews);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: logout },
    ]);
  };

  const totalBookings = appointments.length;
  const todayAppointments = appointments.filter(appt => {
    const today = new Date().toDateString();
    return new Date(appt.date).toDateString() === today;
  });
  const totalEarnings = appointments.filter(appt => appt.status === 'completed').length * 50; // Mock calculation

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSubtitle}>{userInfo?.name || 'Provider'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="calendar-outline" size={30} color="#6366F1" />
            <Text style={styles.statNumber}>{totalBookings}</Text>
            <Text style={styles.statLabel}>Total Bookings</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="today-outline" size={30} color="#10B981" />
            <Text style={styles.statNumber}>{todayAppointments.length}</Text>
            <Text style={styles.statLabel}>Today's Appointments</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="cash-outline" size={30} color="#F59E0B" />
            <Text style={styles.statNumber}>${totalEarnings}</Text>
            <Text style={styles.statLabel}>Total Earnings</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(provider)/profile')}>
            <Ionicons name="person-outline" size={24} color="#6366F1" />
            <Text style={styles.actionText}>Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(provider)/services')}>
            <Ionicons name="construct-outline" size={24} color="#6366F1" />
            <Text style={styles.actionText}>Services</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(provider)/availability')}>
            <Ionicons name="time-outline" size={24} color="#6366F1" />
            <Text style={styles.actionText}>Availability</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(provider)/appointments')}>
            <Ionicons name="list-outline" size={24} color="#6366F1" />
            <Text style={styles.actionText}>Appointments</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Appointments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Appointments</Text>
          {appointments.slice(0, 3).map((appt) => (
            <TouchableOpacity
              key={appt._id}
              style={styles.appointmentCard}
              onPress={() => router.push(`/(provider)/appointment/${appt._id}`)}
            >
              <View style={styles.appointmentInfo}>
                <Text style={styles.appointmentService}>{appt.serviceName}</Text>
                <Text style={styles.appointmentCustomer}>{appt.customerName}</Text>
                <Text style={styles.appointmentDate}>{new Date(appt.date).toLocaleDateString()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appt.status) }]}>
                <Text style={styles.statusText}>{appt.status}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Reviews */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Reviews</Text>
          {reviews.slice(0, 3).map((review) => (
            <View key={review._id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewCustomer}>{review.customerName}</Text>
                <View style={styles.rating}>
                  {[...Array(5)].map((_, i) => (
                    <Ionicons
                      key={i}
                      name={i < review.rating ? 'star' : 'star-outline'}
                      size={14}
                      color="#F59E0B"
                    />
                  ))}
                </View>
              </View>
              <Text style={styles.reviewComment}>{review.comment}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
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
  header: {
    backgroundColor: '#6366F1',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 14, color: '#E0E7FF', marginTop: 4 },
  scrollView: { flex: 1 },
  statsContainer: { flexDirection: 'row', padding: 20, justifyContent: 'space-between' },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginTop: 10 },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 5 },
  actionsContainer: { flexDirection: 'row', flexWrap: 'wrap', padding: 20 },
  actionBtn: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: '45%',
    margin: '2.5%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: { fontSize: 14, color: '#1F2937', marginTop: 10 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 10 },
  appointmentCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appointmentInfo: { flex: 1 },
  appointmentService: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
  appointmentCustomer: { fontSize: 14, color: '#6B7280' },
  appointmentDate: { fontSize: 12, color: '#9CA3AF' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
  statusText: { fontSize: 12, color: '#fff', fontWeight: 'bold' },
  reviewCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  reviewCustomer: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
  rating: { flexDirection: 'row' },
  reviewComment: { fontSize: 14, color: '#6B7280' },
});
