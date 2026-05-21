import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getAvailability, createAvailability, updateAvailability, deleteAvailability } from '../../services/providerApi';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function AvailabilityScreen() {
  const router = useRouter();
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [formData, setFormData] = useState({
    day: 'Monday',
    startTime: '09:00',
    endTime: '17:00',
  });

  const fetchAvailability = async () => {
    setLoading(true);
    const result = await getAvailability();
    if (result.success) {
      setAvailability(result.availability);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAvailability();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAvailability();
    setRefreshing(false);
  };

  const handleSave = async () => {
    if (formData.startTime >= formData.endTime) {
      Alert.alert('Error', 'End time must be after start time');
      return;
    }

    const slotData = {
      day: formData.day,
      startTime: formData.startTime,
      endTime: formData.endTime,
    };

    setLoading(true);
    const result = editingSlot
      ? await updateAvailability(editingSlot._id, slotData)
      : await createAvailability(slotData);

    setLoading(false);
    if (result.success) {
      Alert.alert('Success', editingSlot ? 'Availability updated' : 'Availability added');
      setFormData({ day: 'Monday', startTime: '09:00', endTime: '17:00' });
      setEditingSlot(null);
      fetchAvailability();
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const handleEdit = (slot) => {
    setEditingSlot(slot);
    setFormData({
      day: slot.day,
      startTime: slot.startTime,
      endTime: slot.endTime,
    });
  };

  const handleDelete = (slot) => {
    Alert.alert(
      'Delete Availability',
      `Are you sure you want to delete ${slot.day} slot?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteAvailability(slot._id);
            if (result.success) {
              setAvailability(availability.filter(a => a._id !== slot._id));
              Alert.alert('Success', 'Availability deleted');
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  const renderAvailability = () => {
    const grouped = availability.reduce((acc, slot) => {
      if (!acc[slot.day]) acc[slot.day] = [];
      acc[slot.day].push(slot);
      return acc;
    }, {});

    return DAYS.map(day => (
      <View key={day} style={styles.dayContainer}>
        <Text style={styles.dayTitle}>{day}</Text>
        {grouped[day]?.map(slot => (
          <View key={slot._id} style={styles.slotCard}>
            <Text style={styles.slotTime}>{slot.startTime} - {slot.endTime}</Text>
            <View style={styles.slotActions}>
              <TouchableOpacity onPress={() => handleEdit(slot)}>
                <Ionicons name="pencil" size={20} color="#6366F1" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(slot)}>
                <Ionicons name="trash" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        )) || <Text style={styles.noSlots}>No slots set</Text>}
      </View>
    ));
  };

  if (loading && availability.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Availability</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.form}>
          <Text style={styles.formTitle}>{editingSlot ? 'Edit Slot' : 'Add New Slot'}</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Day</Text>
            <View style={styles.picker}>
              {DAYS.map(day => (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayOption, formData.day === day && styles.dayOptionSelected]}
                  onPress={() => setFormData({ ...formData, day })}
                >
                  <Text style={[styles.dayOptionText, formData.day === day && styles.dayOptionTextSelected]}>
                    {day.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.timeFields}>
            <View style={styles.field}>
              <Text style={styles.label}>Start Time</Text>
              <TextInput
                style={styles.timeInput}
                value={formData.startTime}
                onChangeText={(text) => setFormData({ ...formData, startTime: text })}
                placeholder="09:00"
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>End Time</Text>
              <TextInput
                style={styles.timeInput}
                value={formData.endTime}
                onChangeText={(text) => setFormData({ ...formData, endTime: text })}
                placeholder="17:00"
              />
            </View>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>{editingSlot ? 'Update' : 'Add'} Slot</Text>
            )}
          </TouchableOpacity>

          {editingSlot && (
            <TouchableOpacity style={styles.cancelBtn} onPress={() => {
              setEditingSlot(null);
              setFormData({ day: 'Monday', startTime: '09:00', endTime: '17:00' });
            }}>
              <Text style={styles.cancelBtnText}>Cancel Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.availabilityList}>
          {renderAvailability()}
        </View>
      </View>
    </ScrollView>
  );
}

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
  form: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 15 },
  field: { marginBottom: 15 },
  label: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 5 },
  picker: { flexDirection: 'row', flexWrap: 'wrap' },
  dayOption: {
    padding: 10,
    margin: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  dayOptionSelected: { backgroundColor: '#6366F1', borderColor: '#6366F1' },
  dayOptionText: { fontSize: 14, color: '#6B7280' },
  dayOptionTextSelected: { color: '#fff' },
  timeFields: { flexDirection: 'row', justifyContent: 'space-between' },
  timeInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    width: '48%',
  },
  saveBtn: {
    backgroundColor: '#10B981',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cancelBtn: {
    backgroundColor: '#6B7280',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  availabilityList: { marginTop: 20 },
  dayContainer: { marginBottom: 20 },
  dayTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 10 },
  slotCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  slotTime: { fontSize: 16, color: '#1F2937' },
  slotActions: { flexDirection: 'row' },
  noSlots: { fontSize: 14, color: '#9CA3AF', fontStyle: 'italic' },
});