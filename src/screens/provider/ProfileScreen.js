import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../contexts/AuthContext';
import {
  getProviderProfile,
  createProviderProfile,
  updateProviderProfile,
  deleteProviderProfile,
} from '../../services/providerApi';

export default function ProfileScreen() {
  const router = useRouter();
  const { logout } = useContext(AuthContext);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    category: '',
    location: '',
    description: '',
  });

  const [errors, setErrors] = useState({});

  const fetchProfile = async () => {
    setLoading(true);
    const result = await getProviderProfile();
    if (result.success) {
      setProfile(result.profile);
      setFormData({
        name: result.profile.name || '',
        businessName: result.profile.businessName || '',
        category: result.profile.category || '',
        location: result.profile.location || '',
        description: result.profile.description || '',
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.businessName.trim()) newErrors.businessName = 'Business name is required';
    if (!formData.category.trim()) newErrors.category = 'Category is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    const result = profile
      ? await updateProviderProfile(formData)
      : await createProviderProfile(formData);

    setSaving(false);
    if (result.success) {
      Alert.alert('Success', profile ? 'Profile updated successfully' : 'Profile created successfully');
      setIsEditing(false);
      fetchProfile();
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteProviderProfile();
            if (result.success) {
              Alert.alert('Account Deleted', 'Your account has been deleted.');
              logout();
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
          <Ionicons name={isEditing ? 'close' : 'pencil'} size={24} color="#1F2937" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {isEditing ? (
          <>
            <View style={styles.field}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Your name"
              />
              {errors.name && <Text style={styles.error}>{errors.name}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Business Name</Text>
              <TextInput
                style={styles.input}
                value={formData.businessName}
                onChangeText={(text) => setFormData({ ...formData, businessName: text })}
                placeholder="Business name"
              />
              {errors.businessName && <Text style={styles.error}>{errors.businessName}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Category</Text>
              <TextInput
                style={styles.input}
                value={formData.category}
                onChangeText={(text) => setFormData({ ...formData, category: text })}
                placeholder="e.g., Salon, Clinic"
              />
              {errors.category && <Text style={styles.error}>{errors.category}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                value={formData.location}
                onChangeText={(text) => setFormData({ ...formData, location: text })}
                placeholder="City, State"
              />
              {errors.location && <Text style={styles.error}>{errors.location}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, { height: 80 }]}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Describe your business"
                multiline
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.profileView}>
              <View style={styles.profileItem}>
                <Text style={styles.profileLabel}>Name:</Text>
                <Text style={styles.profileValue}>{profile?.name || 'Not set'}</Text>
              </View>
              <View style={styles.profileItem}>
                <Text style={styles.profileLabel}>Business Name:</Text>
                <Text style={styles.profileValue}>{profile?.businessName || 'Not set'}</Text>
              </View>
              <View style={styles.profileItem}>
                <Text style={styles.profileLabel}>Category:</Text>
                <Text style={styles.profileValue}>{profile?.category || 'Not set'}</Text>
              </View>
              <View style={styles.profileItem}>
                <Text style={styles.profileLabel}>Location:</Text>
                <Text style={styles.profileValue}>{profile?.location || 'Not set'}</Text>
              </View>
              <View style={styles.profileItem}>
                <Text style={styles.profileLabel}>Description:</Text>
                <Text style={styles.profileValue}>{profile?.description || 'Not set'}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.registerBtn} onPress={() => router.push('/(provider)/register-center')}>
              <Text style={styles.registerBtnText}>Register Your Center</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete Account</Text>
        </TouchableOpacity>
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
  field: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  error: { color: '#EF4444', fontSize: 14, marginTop: 5 },
  saveBtn: {
    backgroundColor: '#10B981',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  registerBtn: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  registerBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  profileView: { backgroundColor: '#fff', padding: 20, borderRadius: 10 },
  profileItem: { flexDirection: 'row', marginBottom: 15 },
  profileLabel: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', width: 120 },
  profileValue: { fontSize: 16, color: '#6B7280', flex: 1 },
  deleteBtn: {
    backgroundColor: '#EF4444',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 30,
  },
  deleteBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});