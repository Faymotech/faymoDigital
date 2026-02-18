import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { BrandingFooter } from '../components/Branding';

export default function AccountScreen() {
  const { user } = useAuth();
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Account</Text>
      <View style={styles.section}>
        <Text style={styles.label}>Full Name</Text>
        <Text style={styles.value}>{user?.fullName || user?.username || '—'}</Text>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email || '—'}</Text>
        <Text style={styles.label}>Username</Text>
        <Text style={styles.value}>{user?.username || '—'}</Text>
      </View>
      <BrandingFooter style={styles.brandingFooter} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 16 },
  section: { backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 24 },
  label: { fontSize: 12, color: '#666', marginTop: 12, marginBottom: 4 },
  value: { fontSize: 16, color: '#111', marginBottom: 8 },
  brandingFooter: { marginTop: 'auto', paddingTop: 24, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
});
