import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { BrandingFooter } from '../components/Branding';

export default function SettingsScreen() {
  const { logout } = useAuth();
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.info}>FAYMO-MBanking</Text>
        <Text style={styles.info}>Version 1.0.0</Text>
        <Text style={styles.info}>Developed by FAYMO Technologies</Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={logout}>
        <Text style={styles.buttonText}>Sign out</Text>
      </TouchableOpacity>
      <BrandingFooter style={styles.brandingFooter} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 24 },
  section: { marginBottom: 24, padding: 16, backgroundColor: '#fff', borderRadius: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111', marginBottom: 12 },
  info: { fontSize: 14, color: '#666', marginBottom: 6 },
  button: { backgroundColor: '#dc2626', padding: 16, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 24 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  brandingFooter: { marginTop: 'auto', paddingTop: 24, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
});
