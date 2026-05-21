import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { createCenter } from '@/src/services/providerApi';



export default function RegisterCenterScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    contact: '',
    type: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);



  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Center name is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.contact.trim()) newErrors.contact = 'Contact information is required';
    if (!formData.type.trim()) newErrors.type = 'Center type is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      const centerResult = await createCenter({
        name: formData.name,
        location: formData.location,
        contact: formData.contact,
        type: formData.type,
        packageType: 'Basic', // Default to Basic since payment is removed
      });

      if (!centerResult.success) {
        throw new Error(centerResult.message || 'Could not register center.');
      }

      if (Platform.OS === 'web') {
        alert('Center Registered: Your service center is registered and ready for customers.');
        router.push('/(tabs)');
      } else {
        Alert.alert('Center Registered', 'Your service center is registered and ready for customers.', [
          { text: 'OK', onPress: () => router.push('/(tabs)') },
        ]);
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      const errorMsg = error.message || 'Something went wrong while registering your center.';
      if (Platform.OS === 'web') {
        alert('Registration Failed: ' + errorMsg);
      } else {
        Alert.alert('Registration Failed', errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Register Your Center</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Center Name</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="Enter center name"
          />
          {errors.name && <Text style={styles.error}>{errors.name}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            value={formData.location}
            onChangeText={(text) => setFormData({ ...formData, location: text })}
            placeholder="City, state"
          />
          {errors.location && <Text style={styles.error}>{errors.location}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Contact</Text>
          <TextInput
            style={styles.input}
            value={formData.contact}
            onChangeText={(text) => setFormData({ ...formData, contact: text })}
            placeholder="Phone or email"
          />
          {errors.contact && <Text style={styles.error}>{errors.contact}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Center Type</Text>
          <TextInput
            style={styles.input}
            value={formData.type}
            onChangeText={(text) => setFormData({ ...formData, type: text })}
            placeholder="e.g., Salon, Clinic"
          />
          {errors.type && <Text style={styles.error}>{errors.type}</Text>}
        </View>



        <TouchableOpacity style={styles.payButton} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payButtonText}>Register Center</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  contentContainer: { padding: 24 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#111827',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  error: {
    marginTop: 6,
    color: '#DC2626',
    fontSize: 12,
  },
  payButton: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  payButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});