import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { checkServerHealth } from '../api/health';
import LoginSettingsModal from './LoginSettingsModal';
import { BrandingHeader, BrandingFooter } from '../components/Branding';

import EnrollmentScreen from './EnrollmentScreen';

export default function LoginScreen() {
  const { login, loading, refreshAuth } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [serverStatus, setServerStatus] = useState({ available: null, checking: true });
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [showEnrollment, setShowEnrollment] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      setServerStatus({ available: null, checking: true });
      const result = await checkServerHealth();
      setServerStatus({ ...result, checking: false });
    };
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async () => {
    const u = username.trim();
    const p = password;
    if (!u || !p) {
      Alert.alert('Error', 'Please enter username and password.');
      return;
    }
    const result = await login(u, p);
    if (!result.ok) {
      Alert.alert('Login failed', result.message || 'Invalid username or password.');
    }
  };

  const handleSettingsSave = () => {
    // Re-check server health after URL change
    const checkHealth = async () => {
      setServerStatus({ available: null, checking: true });
      const result = await checkServerHealth();
      setServerStatus({ ...result, checking: false });
    };
    checkHealth();
  };

  const handleEnrollSuccess = () => {
    setShowEnrollment(false);
    refreshAuth();
  };

  if (showEnrollment) {
    return <EnrollmentScreen onEnrollSuccess={handleEnrollSuccess} onCancel={() => setShowEnrollment(false)} />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableOpacity
        style={styles.settingsButton}
        onPress={() => setSettingsVisible(true)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.settingsIcon}>⚙️</Text>
      </TouchableOpacity>
      <View style={styles.form}>
        <BrandingHeader />
        <Text style={styles.title}>Sign in</Text>
        <View style={styles.serverStatus}>
          {serverStatus.checking ? (
            <View style={styles.statusRow}>
              <ActivityIndicator size="small" color="#666" />
              <Text style={styles.statusText}>Checking server...</Text>
            </View>
          ) : serverStatus.available ? (
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotOnline]} />
              <Text style={[styles.statusText, styles.statusTextOnline]}>Server available</Text>
            </View>
          ) : (
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotOffline]} />
              <Text style={[styles.statusText, styles.statusTextOffline]}>
                Server unavailable {serverStatus.error ? `(${serverStatus.error})` : ''}
              </Text>
            </View>
          )}
        </View>
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor="#888"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#888"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
        />
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Sign in</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.enrollButton} onPress={() => setShowEnrollment(true)}>
          <Text style={styles.enrollText}>Existing customer? Enroll here</Text>
        </TouchableOpacity>
        <BrandingFooter style={styles.brandingFooter} />
      </View>
      <LoginSettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onSave={handleSettingsSave}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f5f5f5',
  },
  form: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
    color: '#111',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 14,
    color: '#111',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  serverStatus: {
    marginBottom: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusDotOnline: {
    backgroundColor: '#10b981',
  },
  statusDotOffline: {
    backgroundColor: '#ef4444',
  },
  statusText: {
    fontSize: 13,
    color: '#666',
  },
  statusTextOnline: {
    color: '#059669',
  },
  statusTextOffline: {
    color: '#dc2626',
  },
  settingsButton: {
    position: 'absolute',
    top: 50,
    right: 24,
    zIndex: 10,
    padding: 8,
  },
  settingsIcon: {
    fontSize: 24,
  },
  brandingFooter: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  enrollButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  enrollText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '500',
  },
});
