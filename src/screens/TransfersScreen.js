import React, { useState, useCallback } from 'react';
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
import { useAuth } from '../auth/AuthContext';
import {
  submitTransfer,
  getTransferHistory,
  TRANSFER_TYPES,
  mapTransferError,
} from '../api/transfers';
import { getAccountSummary } from '../api/accounts';
import { getDeviceId } from '../storage/deviceId';

const STEPS = { form: 1, disclosure: 2, confirm: 3, result: 4 };

export default function TransfersScreen() {
  const { user } = useAuth();
  const [step, setStep] = useState(STEPS.form);
  const [typeIndex, setTypeIndex] = useState(0);
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [account, setAccount] = useState(null);

  const typeInfo = TRANSFER_TYPES[typeIndex] ?? TRANSFER_TYPES[0];
  const typeValue = typeInfo.value;
  const fee = 0;
  const totalDebit = (parseFloat(amount) || 0) + fee;

  const loadHistoryAndAccount = useCallback(async () => {
    if (!user?.id) return;
    const accRes = await getAccountSummary();
    if (!accRes._logout && accRes.ok && accRes.parsed) {
      setAccount(accRes.parsed);
    }
    const res = await getTransferHistory(user.id, 10);
    if (res._logout) return;
    if (res.parsed?.data && Array.isArray(res.parsed.data)) setHistory(res.parsed.data);
  }, [user?.id]);

  React.useEffect(() => {
    loadHistoryAndAccount();
  }, [loadHistoryAndAccount]);

  const reset = () => {
    setStep(STEPS.form);
    setAmount('');
    setRecipient('');
    setDetails('');
    setResult(null);
    setError(null);
  };

  const handleConfirmSubmit = async () => {
    if (!user?.id) return;
    if (!account?.accountId) {
      Alert.alert('Error', 'Account details could not be found.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await submitTransfer(
        user.id,
        typeValue,
        parseFloat(amount) || 0,
        recipient.trim(),
        details ? details.trim() : undefined
      );
      if (res._logout) return;
      if (res.ok && res.parsed) {
        setResult(res.parsed);
        setStep(STEPS.result);
        loadHistoryAndAccount();
      } else {
        const msg = mapTransferError(res.data?.error, res.parsed?.message || res.data?.message);
        setError(msg);
        Alert.alert('Transfer failed', msg);
      }
    } catch (e) {
      const errMsg = e.message || 'Network error';
      setError(errMsg);
      Alert.alert('Error', errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (step === STEPS.result && result) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Receipt</Text>
        <View style={styles.receipt}>
          <Text style={styles.receiptLabel}>Reference</Text>
          <Text style={styles.receiptValue}>{result.cbsReferenceNumber || '—'}</Text>
          <Text style={styles.receiptLabel}>Status</Text>
          <Text style={styles.receiptValue}>{result.finalStatus || '—'}</Text>
          {result.message ? <Text style={styles.receiptMessage}>{result.message}</Text> : null}
        </View>
        <TouchableOpacity style={styles.primaryButton} onPress={reset}>
          <Text style={styles.primaryButtonText}>New transfer</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (step === STEPS.confirm) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Confirm transfer</Text>
        <View style={styles.summary}>
          <Text style={styles.summaryRow}>Type: {typeInfo.label}</Text>
          <Text style={styles.summaryRow}>Amount: GHS {Number(amount).toFixed(2)}</Text>
          {fee > 0 && <Text style={styles.summaryRow}>Fee: GHS {fee.toFixed(2)}</Text>}
          <Text style={styles.summaryRow}>Total debit: GHS {totalDebit.toFixed(2)}</Text>
          <Text style={styles.summaryRow}>Recipient: {recipient}</Text>
          {details ? <Text style={styles.summaryRow}>Details: {details}</Text> : null}
        </View>
        <View style={styles.row}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(STEPS.disclosure)} disabled={loading}>
            <Text style={styles.secondaryButtonText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleConfirmSubmit}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Confirm</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (step === STEPS.disclosure) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Disclosure</Text>
        <View style={styles.disclosure}>
          <Text style={styles.disclosureText}>Type: {typeInfo.label}</Text>
          <Text style={styles.disclosureText}>Settlement: {typeInfo.settlement}</Text>
          {fee > 0 && <Text style={styles.disclosureText}>Fee: GHS {fee.toFixed(2)}</Text>}
          <Text style={styles.disclosureText}>Total amount to debit: GHS {totalDebit.toFixed(2)}</Text>
        </View>
        <View style={styles.row}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(STEPS.form)}>
            <Text style={styles.secondaryButtonText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryButton} onPress={() => setStep(STEPS.confirm)}>
            <Text style={styles.primaryButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  const canProceed = amount && recipient && (parseFloat(amount) || 0) > 0;
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.title}>New transfer</Text>
      <Text style={styles.label}>Type</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
        {TRANSFER_TYPES.map((t, i) => (
          <TouchableOpacity
            key={t.value}
            style={[styles.typeChip, i === typeIndex && styles.typeChipActive]}
            onPress={() => setTypeIndex(i)}
          >
            <Text style={[styles.typeChipText, i === typeIndex && styles.typeChipTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <Text style={styles.label}>Amount (GHS)</Text>
      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0.00"
        placeholderTextColor="#888"
      />
      <Text style={styles.label}>Recipient</Text>
      <TextInput
        style={styles.input}
        value={recipient}
        onChangeText={setRecipient}
        placeholder="Account or number"
        placeholderTextColor="#888"
      />
      <Text style={styles.label}>Details (optional)</Text>
      <TextInput
        style={styles.input}
        value={details}
        onChangeText={setDetails}
        placeholder="Reference or note"
        placeholderTextColor="#888"
      />
      <TouchableOpacity
        style={[styles.primaryButton, (!canProceed || loading) && styles.buttonDisabled]}
        onPress={() => setStep(STEPS.disclosure)}
        disabled={!canProceed || loading}
      >
        <Text style={styles.primaryButtonText}>Continue</Text>
      </TouchableOpacity>

      {history.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Recent transfers</Text>
          {history.slice(0, 5).map((tx) => (
            <View key={tx.id || tx.referenceNumber} style={styles.historyRow}>
              <Text style={styles.historyType}>{tx.type}</Text>
              <Text style={styles.historyAmount}>GHS {Number(tx.amount).toFixed(2)}</Text>
              <Text style={styles.historyRecipient}>{tx.recipient}</Text>
              <Text style={styles.historyStatus}>{tx.status}</Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContent: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 20 },
  label: { fontSize: 14, color: '#333', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 14,
    backgroundColor: '#fff',
    color: '#111',
  },
  typeRow: { marginBottom: 14, flexGrow: 0 },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#e5e7eb',
  },
  typeChipActive: { backgroundColor: '#2563eb' },
  typeChipText: { fontSize: 14, color: '#374151' },
  typeChipTextActive: { color: '#fff', fontWeight: '600' },
  primaryButton: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2563eb',
    flex: 1,
    marginRight: 8,
  },
  secondaryButtonText: { color: '#2563eb', fontSize: 16, fontWeight: '600' },
  buttonDisabled: { opacity: 0.7 },
  row: { flexDirection: 'row', marginTop: 24, gap: 8 },
  disclosure: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 20 },
  disclosureText: { fontSize: 16, color: '#333', marginBottom: 8 },
  summary: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 20 },
  summaryRow: { fontSize: 16, color: '#333', marginBottom: 8 },
  receipt: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 24 },
  receiptLabel: { fontSize: 12, color: '#666', marginTop: 12, marginBottom: 2 },
  receiptValue: { fontSize: 16, color: '#111', fontWeight: '500' },
  receiptMessage: { marginTop: 16, fontSize: 14, color: '#059669' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#111', marginTop: 32, marginBottom: 12 },
  historyRow: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  historyType: { fontSize: 14, fontWeight: '600', color: '#111', marginRight: 8 },
  historyAmount: { fontSize: 14, color: '#059669', marginRight: 8 },
  historyRecipient: { fontSize: 14, color: '#666', flex: 1 },
  historyStatus: { fontSize: 12, color: '#666' },
});
