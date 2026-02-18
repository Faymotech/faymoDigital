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
  getLoanQuote,
  applyForLoan,
  getLoanHistory,
  repayLoan,
} from '../api/loans';
import CreditEligibilityScreen from './CreditEligibilityScreen';
import { getDeviceId } from '../storage/deviceId';

export default function LoansScreen() {
  const { user } = useAuth();
  const [tab, setTab] = useState('eligibility');
  const [amount, setAmount] = useState('');
  const [durationMonths, setDurationMonths] = useState('1');
  const [quote, setQuote] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [repayLoanId, setRepayLoanId] = useState(null);
  const [repayAmount, setRepayAmount] = useState('');
  const [result, setResult] = useState(null);

  const loadHistory = useCallback(async () => {
    if (!user?.id) return;
    const res = await getLoanHistory(user.id);
    if (res._logout) return;
    if (res.parsed?.data && Array.isArray(res.parsed.data)) setHistory(res.parsed.data);
  }, [user?.id]);

  React.useEffect(() => {
    if (tab === 'history') loadHistory();
  }, [tab, loadHistory]);

  const handleGetQuote = async () => {
    if (!user?.id) return;
    const amt = parseFloat(amount) || 0;
    const dur = parseInt(durationMonths, 10) || 1;
    if (amt < 10 || amt > 100000) {
      Alert.alert('Invalid amount', 'Loan amount must be between GHS 10 and GHS 100,000.');
      return;
    }
    setLoading(true);
    setQuote(null);
    try {
      const res = await getLoanQuote(user.id, amt, dur);
      if (res._logout) return;
      if (res.ok && res.parsed?.success && res.parsed?.data) {
        setQuote(res.parsed.data);
      } else {
        Alert.alert('Quote failed', res.parsed?.message || res.data?.message || 'Could not get quote.');
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!user?.id || !quote) return;
    setLoading(true);
    try {
      const deviceId = await getDeviceId();
      const res = await applyForLoan(
        user.id,
        quote.principal ?? quote.amount ?? parseFloat(amount),
        quote.durationMonths ?? parseInt(durationMonths, 10),
        deviceId
      );
      if (res._logout) return;
      if (res.ok && res.parsed?.success) {
        setResult(res.parsed.data || { message: res.parsed.message });
        setQuote(null);
        setAmount('');
        setDurationMonths('1');
        loadHistory();
      } else {
        Alert.alert('Application failed', res.parsed?.message || res.data?.message || 'Could not submit application.');
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleRepay = async () => {
    if (!repayLoanId || !repayAmount) return;
    setLoading(true);
    try {
      const res = await repayLoan(repayLoanId, parseFloat(repayAmount));
      if (res._logout) return;
      if (res.ok && res.parsed?.success) {
        Alert.alert('Success', res.parsed?.message || 'Repayment submitted.');
        setRepayLoanId(null);
        setRepayAmount('');
        loadHistory();
      } else {
        Alert.alert('Repayment failed', res.parsed?.message || res.data?.message || 'Could not submit repayment.');
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Application submitted</Text>
        <View style={styles.card}>
          <Text style={styles.resultText}>{result.message || 'Your application has been received.'}</Text>
          {result.applicationId && <Text style={styles.resultId}>Ref: {result.applicationId}</Text>}
        </View>
        <TouchableOpacity style={styles.primaryButton} onPress={() => setResult(null)}>
          <Text style={styles.primaryButtonText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'eligibility' && styles.tabActive]}
          onPress={() => setTab('eligibility')}
        >
          <Text style={[styles.tabText, tab === 'eligibility' && styles.tabTextActive]}>Eligibility</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'quote' && styles.tabActive]}
          onPress={() => setTab('quote')}
        >
          <Text style={[styles.tabText, tab === 'quote' && styles.tabTextActive]}>Quote / Apply</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'history' && styles.tabActive]}
          onPress={() => setTab('history')}
        >
          <Text style={[styles.tabText, tab === 'history' && styles.tabTextActive]}>History</Text>
        </TouchableOpacity>
      </View>

      {tab === 'eligibility' && <CreditEligibilityScreen />}

      {tab === 'quote' && (
        <>
          <Text style={styles.title}>Loan quote</Text>
          <Text style={styles.label}>Amount (GHS)</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="e.g. 1000"
            placeholderTextColor="#888"
          />
          <Text style={styles.label}>Duration (months)</Text>
          <TextInput
            style={styles.input}
            value={durationMonths}
            onChangeText={setDurationMonths}
            keyboardType="number-pad"
            placeholder="1"
            placeholderTextColor="#888"
          />
          <TouchableOpacity
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleGetQuote}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Get quote</Text>}
          </TouchableOpacity>

          {quote && (
            <View style={styles.quoteCard}>
              <Text style={styles.quoteTitle}>Truth-in-lending</Text>
              <Text style={styles.quoteRow}>Principal: GHS {Number(quote.principal ?? quote.amount).toFixed(2)}</Text>
              {quote.totalInterest != null && <Text style={styles.quoteRow}>Interest: GHS {Number(quote.totalInterest).toFixed(2)}</Text>}
              {quote.processingFee != null && <Text style={styles.quoteRow}>Fee: GHS {Number(quote.processingFee).toFixed(2)}</Text>}
              <Text style={styles.quoteRow}>Total repayment: GHS {Number(quote.totalRepayment).toFixed(2)}</Text>
              {quote.apr != null && <Text style={styles.quoteRow}>APR: {Number(quote.apr).toFixed(1)}%</Text>}
              {quote.warningMessage ? <Text style={styles.quoteWarning}>{quote.warningMessage}</Text> : null}
              <TouchableOpacity
                style={[styles.primaryButton, styles.applyButton, loading && styles.buttonDisabled]}
                onPress={handleApply}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Apply</Text>}
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      {tab === 'history' && (
        <>
          <Text style={styles.title}>Loan history</Text>
          {history.length === 0 ? (
            <Text style={styles.placeholder}>No loans yet.</Text>
          ) : (
            history.map((loan) => (
              <View key={loan.id} style={styles.historyCard}>
                <Text style={styles.historyAmount}>GHS {Number(loan.amount).toFixed(2)}</Text>
                <Text style={styles.historyStatus}>Status: {loan.status}</Text>
                {loan.totalRepayment != null && <Text style={styles.historyRow}>Total repayment: GHS {Number(loan.totalRepayment).toFixed(2)}</Text>}
                {loan.reason && <Text style={styles.historyReason}>{loan.reason}</Text>}
                {loan.status !== 'Declined' && loan.status !== 'Failed' && (
                  <>
                    {repayLoanId === loan.id ? (
                      <View style={styles.repayRow}>
                        <TextInput
                          style={[styles.input, styles.repayInput]}
                          value={repayAmount}
                          onChangeText={setRepayAmount}
                          keyboardType="decimal-pad"
                          placeholder="Amount"
                          placeholderTextColor="#888"
                        />
                        <TouchableOpacity style={styles.smallButton} onPress={handleRepay} disabled={loading}>
                          <Text style={styles.smallButtonText}>Repay</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.smallButtonSecondary} onPress={() => setRepayLoanId(null)}>
                          <Text style={styles.smallButtonTextSecondary}>Cancel</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity style={styles.smallButton} onPress={() => setRepayLoanId(loan.id)}>
                        <Text style={styles.smallButtonText}>Repay</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContent: { padding: 24, paddingBottom: 48 },
  tabs: { flexDirection: 'row', marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: '#e5e7eb' },
  tabActive: { borderBottomColor: '#2563eb' },
  tabText: { fontSize: 16, color: '#666' },
  tabTextActive: { color: '#2563eb', fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 16 },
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
  primaryButton: { backgroundColor: '#2563eb', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  buttonDisabled: { opacity: 0.7 },
  quoteCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginTop: 24 },
  quoteTitle: { fontSize: 18, fontWeight: '600', color: '#111', marginBottom: 12 },
  quoteRow: { fontSize: 16, color: '#333', marginBottom: 6 },
  quoteWarning: { fontSize: 14, color: '#b45309', marginTop: 12 },
  applyButton: { marginTop: 20 },
  historyCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12 },
  historyAmount: { fontSize: 18, fontWeight: '600', color: '#111', marginBottom: 4 },
  historyStatus: { fontSize: 14, color: '#666', marginBottom: 4 },
  historyRow: { fontSize: 14, color: '#333' },
  historyReason: { fontSize: 12, color: '#dc2626', marginTop: 4 },
  smallButton: { backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignSelf: 'flex-start', marginTop: 8 },
  smallButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  smallButtonSecondary: { alignSelf: 'flex-start', marginTop: 8, marginLeft: 8 },
  smallButtonTextSecondary: { color: '#666', fontSize: 14 },
  repayRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  repayInput: { flex: 1, marginBottom: 0 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 24 },
  resultText: { fontSize: 16, color: '#333' },
  resultId: { fontSize: 14, color: '#666', marginTop: 8 },
  placeholder: { fontSize: 16, color: '#666' },
});
