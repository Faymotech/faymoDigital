import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * FAYMO Technologies branding component.
 * Use for footer/credits across the app.
 */
export function BrandingFooter({ style }) {
  return (
    <View style={[styles.footer, style]}>
      <Text style={styles.brandName}>FAYMO-MBanking</Text>
      <Text style={styles.companyName}>Developed by FAYMO Technologies</Text>
    </View>
  );
}

/**
 * Branding header/logo area for login and key screens.
 */
export function BrandingHeader({ style }) {
  return (
    <View style={[styles.header, style]}>
      <Text style={styles.logo}>FAYMO</Text>
      <Text style={styles.tagline}>Mobile Banking</Text>
      <Text style={styles.company}>FAYMO Technologies</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 12,
    color: '#666',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2563eb',
    letterSpacing: 2,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111',
    marginBottom: 4,
  },
  company: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
});
