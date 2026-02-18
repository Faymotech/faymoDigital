import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { BrandingFooter } from '../components/Branding';

export default function DashboardScreen() {
  const { user } = useAuth();
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.brand}>FAYMO-MBanking</Text>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Welcome, {user?.fullName || user?.username || 'User'}</Text>
      </View>
      <BrandingFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 24, paddingBottom: 48 },
  header: { alignItems: 'center', marginBottom: 32 },
  brand: { fontSize: 20, fontWeight: '700', color: '#2563eb', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
});
