import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getCenterById, updateCenter, deleteCenter } from '@/src/services/providerApi';

const isLikelyObjectId = (s: string) => /^[a-fA-F0-9]{24}$/.test(s);

export default function EditCenterScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const centerIdRaw = Array.isArray(id) ? id[0] : id;
  const centerId = centerIdRaw?.trim() ?? '';

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    contact: '',
    type: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (centerId) return;
    const t = setTimeout(() => {
      setLoading(false);
      const msg = 'Could not open this center. Try again from My Centers.';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Error', msg);
      router.back();
    }, 3000);
    return () => clearTimeout(t);
  }, [centerId, router]);

  useEffect(() => {
    if (!centerId) {
      return;
    }
    if (!isLikelyObjectId(centerId)) {
      setLoading(false);
      const msg = 'Invalid center link. Go back and open the center again from My Centers.';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Error', msg);
      router.back();
      return;
    }

    let cancelled = false;
    (async () => {
      setLoading(true);
      const result = await getCenterById(centerId);
      if (cancelled) return;
      setLoading(false);
      if (!result.success || !result.center) {
        const msg = typeof result.message === 'string' ? result.message : 'Could not load center.';
        if (Platform.OS === 'web') {
          alert(msg);
        } else {
          Alert.alert('Error', msg);
        }
        router.back();
        return;
      }
      const c = result.center;
      setFormData({
        name: c.name ?? '',
        location: c.location ?? '',
        contact: c.contact ?? '',
        type: c.type ?? '',
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [centerId, router]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Center name is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.contact.trim()) newErrors.contact = 'Contact information is required';
    if (!formData.type.trim()) newErrors.type = 'Center type is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!centerId || !isLikelyObjectId(centerId) || !validate()) return;
    setSaving(true);
    try {
      const result = await updateCenter(centerId, {
        name: formData.name.trim(),
        location: formData.location.trim(),
        contact: formData.contact.trim(),
        type: formData.type.trim(),
      });
      if (!result.success) {
        throw new Error(typeof result.message === 'string' ? result.message : 'Update failed');
      }
      if (Platform.OS === 'web') {
        alert('Center updated.');
      } else {
        Alert.alert('Saved', 'Your center was updated.');
      }
      router.back();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Could not update center.';
      if (Platform.OS === 'web') {
        alert(msg);
      } else {
        Alert.alert('Update failed', msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const runDelete = async () => {
    if (!centerId) return;
    setDeleting(true);
    try {
      const result = await deleteCenter(centerId);
      if (!result.success) {
        throw new Error(typeof result.message === 'string' ? result.message : 'Delete failed');
      }
      if (Platform.OS === 'web') {
        alert('Center removed.');
      } else {
        Alert.alert('Removed', 'This center was deleted.');
      }
      router.back();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Could not delete center.';
      if (Platform.OS === 'web') {
        alert(msg);
      } else {
        Alert.alert('Delete failed', msg);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleDelete = () => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Delete this center? This cannot be undone.')) {
        runDelete();
      }
      return;
    }
    Alert.alert('Delete center', 'This cannot be undone. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: runDelete },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Center details</Text>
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
          {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            value={formData.location}
            onChangeText={(text) => setFormData({ ...formData, location: text })}
            placeholder="City, state"
          />
          {errors.location ? <Text style={styles.error}>{errors.location}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Contact</Text>
          <TextInput
            style={styles.input}
            value={formData.contact}
            onChangeText={(text) => setFormData({ ...formData, contact: text })}
            placeholder="Phone or email"
          />
          {errors.contact ? <Text style={styles.error}>{errors.contact}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Center Type</Text>
          <TextInput
            style={styles.input}
            value={formData.type}
            onChangeText={(text) => setFormData({ ...formData, type: text })}
            placeholder="e.g., Salon, Clinic"
          />
          {errors.type ? <Text style={styles.error}>{errors.type}</Text> : null}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving || deleting}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Save changes</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          disabled={saving || deleting}
        >
          {deleting ? (
            <ActivityIndicator color="#DC2626" />
          ) : (
            <Text style={styles.deleteButtonText}>Delete center</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  contentContainer: { padding: 24, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },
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
  field: { marginBottom: 16 },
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
  saveButton: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  deleteButton: {
    marginTop: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  deleteButtonText: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 15,
  },
});
