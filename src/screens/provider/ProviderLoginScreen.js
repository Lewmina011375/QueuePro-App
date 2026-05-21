import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../contexts/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProviderLoginScreen() {
  const router = useRouter();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState('');

  const clearError = (field) => {
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) newErrors.email = 'Email address is required';
    else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = 'Enter a valid email address';

    if (!password) newErrors.password = 'Password is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);

    if (!result.success) {
      Alert.alert('Login Failed', result.message || 'Could not sign in. Please try again.');
    } else {
      Alert.alert('Welcome!', 'You have successfully signed in.');
      router.replace('/(provider)/dashboard');
    }
  };

  const inputRowStyle = (field: string, hasError: boolean) => [
    styles.inputRow,
    focusedField === field && styles.inputRowFocused,
    hasError && styles.inputRowError,
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.headerBg}>
        <View style={styles.headerCircle1} />
        <View style={styles.headerCircle2} />
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.iconBox}>
            <Ionicons name="business" size={32} color="#fff" />
          </View>
          <Text style={styles.appName}>Provider Login</Text>
          <Text style={styles.appTagline}>Sign in to manage your services</Text>
        </View>
      </View>

      {/* Form */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={inputRowStyle('email', !!errors.email)}>
                <Ionicons name="mail-outline" size={20} color={focusedField === 'email' ? '#6366F1' : '#9CA3AF'} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="provider@example.com"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={(t) => { setEmail(t); clearError('email'); }}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField('')}
                />
              </View>
              {errors.email ? <ErrorMsg msg={errors.email} /> : null}
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={inputRowStyle('password', !!errors.password)}>
                <Ionicons name="lock-closed-outline" size={20} color={focusedField === 'password' ? '#6366F1' : '#9CA3AF'} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#9CA3AF"
                  value={password}
                  onChangeText={(t) => { setPassword(t); clearError('password'); }}
                  secureTextEntry={!showPassword}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField('')}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#9CA3AF" />
                </TouchableOpacity>
              </View>
              {errors.password ? <ErrorMsg msg={errors.password} /> : null}
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Text style={styles.loginBtnText}>Sign In</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
                </>
              )}
            </TouchableOpacity>

            {/* Links */}
            <View style={styles.linksRow}>
              <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                <Text style={styles.link}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function ErrorMsg({ msg }) {
  return (
    <View style={errorStyles.row}>
      <Ionicons name="alert-circle" size={14} color="#EF4444" />
      <Text style={errorStyles.text}>{msg}</Text>
    </View>
  );
}

const errorStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  text: { fontSize: 12, color: '#EF4444' },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#6366F1',
  },
  flex: { flex: 1 },
  headerBg: {
    paddingTop: 48,
    paddingBottom: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  headerCircle1: { ... },
  headerCircle2: { ... },
  backBtn: { ... },
  headerContent: { ... },
  iconBox: { ... },
  appName: { ... },
  appTagline: { ... },
  scrollContent: { ... },
  card: { ... },
  fieldGroup: { ... },
  label: { ... },
  inputRow: { ... },
  inputRowFocused: { ... },
  inputRowError: { ... },
  inputIcon: { ... },
  input: { ... },
  eyeBtn: { ... },
  loginBtn: { ... },
  loginBtnDisabled: { ... },
  loginBtnText: { ... },
  linksRow: { ... },
  link: { ... },
});