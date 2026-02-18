import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { getStoredApiBaseUrl, setStoredApiBaseUrl } from '../storage/configStorage';
import { clearApiBaseUrlCache } from '../config/env';
import Constants from 'expo-constants';

export default function LoginSettingsModal({ visible, onClose, onSave }) {
  const [baseUrl, setBaseUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadCurrentUrl();
    }
  }, [visible]);

  const loadCurrentUrl = async () => {
    const stored = await getStoredApiBaseUrl();
    const extra = Constants.expoConfig?.extra ?? {};
    const defaultUrl = extra.apiBaseUrl || 'https://localhost:7001';
    setBaseUrl(stored || defaultUrl);
  };

  const handleSave = async () => {
    const url = baseUrl.trim();
    if (!url) {
      Alert.alert('Error', 'Please enter a valid base URL.');
      return;
    }
    // Basic URL validation
    try {
      new URL(url);
    } catch {
      Alert.alert('Error', 'Please enter a valid URL (e.g., https://localhost:7001)');
      return;
    }
    setLoading(true);
    try {
      await setStoredApiBaseUrl(url);
      clearApiBaseUrlCache();
      Alert.alert('Success', 'Base URL saved. The app will use this URL for API calls.', [
        { text: 'OK', onPress: () => {
          onSave?.();
          onClose();
        }},
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to save base URL.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await setStoredApiBaseUrl(null);
      clearApiBaseUrlCache();
      const extra = Constants.expoConfig?.extra ?? {};
      const defaultUrl = extra.apiBaseUrl || 'https://localhost:7001';
      setBaseUrl(defaultUrl);
      Alert.alert('Success', 'Reset to default base URL.', [
        { text: 'OK', onPress: onClose },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>API Settings</Text>
          <Text style={styles.label}>Base URL</Text>
          <TextInput
            style={styles.input}
            value={baseUrl}
            onChangeText={setBaseUrl}
            placeholder="https://localhost:7001"
            placeholderTextColor="#888"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!loading}
          />
          <Text style={styles.hint}>
            Enter the Banking.API base URL. Changes take effect immediately.
          </Text>
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary]}
              onPress={handleReset}
              disabled={loading}
            >
              <Text style={styles.buttonTextSecondary}>Reset to default</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary, loading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.buttonTextPrimary}>Save</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#111',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 8,
    color: '#111',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 20,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#2563eb',
  },
  buttonSecondary: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonTextPrimary: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    padding: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#666',
    fontSize: 14,
  },
});
