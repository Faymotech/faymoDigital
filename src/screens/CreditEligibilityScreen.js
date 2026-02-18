import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { checkCreditEligibility } from '../api/credit';

export default function CreditEligibilityScreen() {
  const [ghanaCardNumber, setGhanaCardNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCheck = async () => {
    const card = ghanaCardNumber.trim();
    if (!card) {
      Alert.alert('Error', 'Please enter your Ghana Card number.');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await checkCreditEligibility(card);
      if (res._logout) return;
      if (res.ok && res.parsed?.success && res.parsed?.data) {
        setResult(res.parsed.data);
      } else {
        Alert.alert('Check failed', res.parsed?.message || res.data?.message || 'Could not check eligibility.');
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Credit Eligibility</Text>
      <Text style={styles.description}>
        Check your credit eligibility and available credit limit using your Ghana Card number.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Ghana Card Number</Text>
        <TextInput
          style={styles.input}
          value={ghanaCardNumber}
          onChangeText={setGhanaCardNumber}
          placeholder="GHA-123456789-0"
          placeholderTextColor="#888"
          autoCapitalize="characters"
          editable={!loading}
        />
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleCheck}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Check Eligibility</Text>
          )}
        </TouchableOpacity>
      </View>

      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>
            {result.isEligible ? '✓ Eligible for Credit' : '✗ Not Eligible'}
          </Text>
          {result.isEligible ? (
            <>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Credit Limit</Text>
                <Text style={styles.resultValue}>GHS {Number(result.creditLimit || 0).toFixed(2)}</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Bureau Score</Text>
                <Text style={styles.resultValue}>{result.bureauScore || '—'}</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Risk Tier</Text>
                <Text style={styles.resultValue}>{result.riskTier || '—'}</Text>
              </View>
            </>
          ) : null}
          {result.message ? (
            <Text style={styles.resultMessage}>{result.message}</Text>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 8 },
  description: { fontSize: 14, color: '#666', marginBottom: 24, lineHeight: 20 },
  form: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 24 },
  label: { fontSize: 14, color: '#333', marginBottom: 6, fontWeight: '500' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    color: '#111',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resultCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
    marginBottom: 16,
    textAlign: 'center',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  resultLabel: { fontSize: 14, color: '#666' },
  resultValue: { fontSize: 16, fontWeight: '600', color: '#111' },
  resultMessage: {
    fontSize: 14,
    color: '#059669',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
});
