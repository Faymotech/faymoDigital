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
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { faceMatch, submitOnboard } from '../api/kyc';
import { useAuth } from '../auth/AuthContext';

const STEPS = { form: 1, cardFront: 2, cardBack: 3, selfie: 4, faceMatch: 5, review: 6, result: 7 };

export default function OnboardingScreen() {
  const { user } = useAuth();
  const [step, setStep] = useState(STEPS.form);
  const [formData, setFormData] = useState({
    ghanaCardNumber: '',
    firstName: user?.fullName?.split(' ')[0] || '',
    lastName: user?.fullName?.split(' ').slice(1).join(' ') || '',
    dateOfBirth: '',
    phoneNumber: '',
    email: user?.email || '',
    residentialAddress: '',
    city: '',
    region: '',
  });
  const [cardFrontUri, setCardFrontUri] = useState(null);
  const [cardBackUri, setCardBackUri] = useState(null);
  const [selfieUri, setSelfieUri] = useState(null);
  const [faceMatchResult, setFaceMatchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Camera permission is needed to capture photos.');
      return false;
    }
    return true;
  };

  const pickImage = async (source, setUri) => {
    if (source === 'camera') {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setUri(result.assets[0].uri);
      }
    } else {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setUri(result.assets[0].uri);
      }
    }
  };

  const handleFaceMatch = async () => {
    if (!selfieUri || !cardFrontUri) {
      Alert.alert('Error', 'Please capture both selfie and card front photo.');
      return;
    }
    setLoading(true);
    try {
      const res = await faceMatch(selfieUri, cardFrontUri);
      if (res._logout) return;
      if (res.ok && res.data?.match) {
        setFaceMatchResult({ match: true, score: res.data.score });
        setStep(STEPS.review);
      } else {
        Alert.alert(
          'Face match failed',
          res.data?.message || 'Selfie does not match the card photo. Please try again.',
          [
            { text: 'Retry', onPress: () => setStep(STEPS.selfie) },
            { text: 'Continue anyway', onPress: () => setStep(STEPS.review) },
          ]
        );
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Face match verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.ghanaCardNumber || !formData.firstName || !formData.lastName || !formData.phoneNumber) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      const kycPayload = {
        ghanaCardNumber: formData.ghanaCardNumber.trim(),
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString() : null,
        phoneNumber: formData.phoneNumber.trim(),
        email: formData.email.trim() || undefined,
        residentialAddress: formData.residentialAddress.trim() || undefined,
        city: formData.city.trim() || undefined,
        region: formData.region.trim() || undefined,
      };
      const res = await submitOnboard(kycPayload, cardFrontUri, cardBackUri, selfieUri);
      if (res._logout) return;
      if (res.ok && res.data?.token) {
        setResult(res.data);
        setStep(STEPS.result);
      } else {
        Alert.alert('Onboarding failed', res.data?.message || 'Could not complete onboarding.');
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  if (step === STEPS.result && result) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Onboarding Complete</Text>
        <View style={styles.resultCard}>
          <Text style={styles.successText}>✓ Your KYC has been submitted successfully.</Text>
          {result.user && (
            <>
              <Text style={styles.resultLabel}>User ID</Text>
              <Text style={styles.resultValue}>{result.user.id || '—'}</Text>
            </>
          )}
        </View>
        <TouchableOpacity style={styles.button} onPress={() => setStep(STEPS.form)}>
          <Text style={styles.buttonText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (step === STEPS.review) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Review & Submit</Text>
        <View style={styles.reviewSection}>
          <Text style={styles.reviewLabel}>Ghana Card Number</Text>
          <Text style={styles.reviewValue}>{formData.ghanaCardNumber}</Text>
          <Text style={styles.reviewLabel}>Name</Text>
          <Text style={styles.reviewValue}>{formData.firstName} {formData.lastName}</Text>
          <Text style={styles.reviewLabel}>Phone</Text>
          <Text style={styles.reviewValue}>{formData.phoneNumber}</Text>
          {faceMatchResult?.match && (
            <Text style={styles.faceMatchSuccess}>✓ Face match verified</Text>
          )}
        </View>
        <View style={styles.imageRow}>
          {cardFrontUri && (
            <View style={styles.imagePreview}>
              <Image source={{ uri: cardFrontUri }} style={styles.previewImage} />
              <Text style={styles.imageLabel}>Card Front</Text>
            </View>
          )}
          {cardBackUri && (
            <View style={styles.imagePreview}>
              <Image source={{ uri: cardBackUri }} style={styles.previewImage} />
              <Text style={styles.imageLabel}>Card Back</Text>
            </View>
          )}
          {selfieUri && (
            <View style={styles.imagePreview}>
              <Image source={{ uri: selfieUri }} style={styles.previewImage} />
              <Text style={styles.imageLabel}>Selfie</Text>
            </View>
          )}
        </View>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(STEPS.form)} disabled={loading}>
            <Text style={styles.secondaryButtonText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (step === STEPS.faceMatch) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Face Match Verification</Text>
        <Text style={styles.description}>
          We'll verify that your selfie matches your Ghana Card photo.
        </Text>
        <View style={styles.imageRow}>
          {selfieUri && (
            <View style={styles.imagePreview}>
              <Image source={{ uri: selfieUri }} style={styles.previewImage} />
              <Text style={styles.imageLabel}>Selfie</Text>
            </View>
          )}
          {cardFrontUri && (
            <View style={styles.imagePreview}>
              <Image source={{ uri: cardFrontUri }} style={styles.previewImage} />
              <Text style={styles.imageLabel}>Card Photo</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleFaceMatch}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify Match</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(STEPS.selfie)}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (step === STEPS.selfie) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Take Selfie</Text>
        <Text style={styles.description}>
          Take a clear selfie showing your face. This will be matched against your Ghana Card photo.
        </Text>
        {selfieUri && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: selfieUri }} style={styles.previewImage} />
            <TouchableOpacity style={styles.removeButton} onPress={() => setSelfieUri(null)}>
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.imageButton} onPress={() => pickImage('camera', setSelfieUri)}>
            <Text style={styles.imageButtonText}>📷 Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imageButton} onPress={() => pickImage('gallery', setSelfieUri)}>
            <Text style={styles.imageButtonText}>🖼️ Choose from Gallery</Text>
          </TouchableOpacity>
        </View>
        {selfieUri && (
          <TouchableOpacity style={styles.button} onPress={() => setStep(STEPS.faceMatch)}>
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(STEPS.cardBack)}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (step === STEPS.cardBack) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Ghana Card Back</Text>
        <Text style={styles.description}>Capture or select the back of your Ghana Card.</Text>
        {cardBackUri && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: cardBackUri }} style={styles.previewImage} />
            <TouchableOpacity style={styles.removeButton} onPress={() => setCardBackUri(null)}>
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.imageButton} onPress={() => pickImage('camera', setCardBackUri)}>
            <Text style={styles.imageButtonText}>📷 Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imageButton} onPress={() => pickImage('gallery', setCardBackUri)}>
            <Text style={styles.imageButtonText}>🖼️ Choose from Gallery</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.button} onPress={() => setStep(STEPS.selfie)} disabled={!cardBackUri}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(STEPS.cardFront)}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (step === STEPS.cardFront) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Ghana Card Front</Text>
        <Text style={styles.description}>Capture or select the front of your Ghana Card (with your photo).</Text>
        {cardFrontUri && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: cardFrontUri }} style={styles.previewImage} />
            <TouchableOpacity style={styles.removeButton} onPress={() => setCardFrontUri(null)}>
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.imageButton} onPress={() => pickImage('camera', setCardFrontUri)}>
            <Text style={styles.imageButtonText}>📷 Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imageButton} onPress={() => pickImage('gallery', setCardFrontUri)}>
            <Text style={styles.imageButtonText}>🖼️ Choose from Gallery</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.button} onPress={() => setStep(STEPS.cardBack)} disabled={!cardFrontUri}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(STEPS.form)}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Form step
  const canProceed =
    formData.ghanaCardNumber && formData.firstName && formData.lastName && formData.phoneNumber;
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>KYC / Onboarding</Text>
      <Text style={styles.description}>
        Complete your identity verification. You'll need your Ghana Card and a selfie.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Ghana Card Number *</Text>
        <TextInput
          style={styles.input}
          value={formData.ghanaCardNumber}
          onChangeText={(v) => setFormData({ ...formData, ghanaCardNumber: v })}
          placeholder="GHA-123456789-0"
          placeholderTextColor="#888"
          autoCapitalize="characters"
        />
        <Text style={styles.label}>First Name *</Text>
        <TextInput
          style={styles.input}
          value={formData.firstName}
          onChangeText={(v) => setFormData({ ...formData, firstName: v })}
          placeholder="John"
          placeholderTextColor="#888"
        />
        <Text style={styles.label}>Last Name *</Text>
        <TextInput
          style={styles.input}
          value={formData.lastName}
          onChangeText={(v) => setFormData({ ...formData, lastName: v })}
          placeholder="Doe"
          placeholderTextColor="#888"
        />
        <Text style={styles.label}>Date of Birth</Text>
        <TextInput
          style={styles.input}
          value={formData.dateOfBirth}
          onChangeText={(v) => setFormData({ ...formData, dateOfBirth: v })}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#888"
        />
        <Text style={styles.label}>Phone Number *</Text>
        <TextInput
          style={styles.input}
          value={formData.phoneNumber}
          onChangeText={(v) => setFormData({ ...formData, phoneNumber: v })}
          placeholder="+233241234567"
          placeholderTextColor="#888"
          keyboardType="phone-pad"
        />
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={formData.email}
          onChangeText={(v) => setFormData({ ...formData, email: v })}
          placeholder="email@example.com"
          placeholderTextColor="#888"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={styles.label}>Residential Address</Text>
        <TextInput
          style={styles.input}
          value={formData.residentialAddress}
          onChangeText={(v) => setFormData({ ...formData, residentialAddress: v })}
          placeholder="Street address"
          placeholderTextColor="#888"
        />
        <Text style={styles.label}>City</Text>
        <TextInput
          style={styles.input}
          value={formData.city}
          onChangeText={(v) => setFormData({ ...formData, city: v })}
          placeholder="Accra"
          placeholderTextColor="#888"
        />
        <Text style={styles.label}>Region</Text>
        <TextInput
          style={styles.input}
          value={formData.region}
          onChangeText={(v) => setFormData({ ...formData, region: v })}
          placeholder="Greater Accra"
          placeholderTextColor="#888"
        />
        <TouchableOpacity
          style={[styles.button, (!canProceed || loading) && styles.buttonDisabled]}
          onPress={() => setStep(STEPS.cardFront)}
          disabled={!canProceed || loading}
        >
          <Text style={styles.buttonText}>Continue to Document Capture</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 8 },
  description: { fontSize: 14, color: '#666', marginBottom: 24, lineHeight: 20 },
  form: { backgroundColor: '#fff', padding: 20, borderRadius: 12 },
  label: { fontSize: 14, color: '#333', marginTop: 12, marginBottom: 6, fontWeight: '500' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 8,
    color: '#111',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#2563eb',
  },
  secondaryButtonText: { color: '#2563eb', fontSize: 16, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  imageButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  imageButtonText: { fontSize: 14, color: '#374151', fontWeight: '600' },
  imagePreview: { marginBottom: 16, alignItems: 'center' },
  previewImage: { width: 200, height: 150, borderRadius: 8, marginBottom: 8 },
  imageLabel: { fontSize: 12, color: '#666' },
  removeButton: { marginTop: 8 },
  removeButtonText: { color: '#dc2626', fontSize: 14 },
  imageRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  reviewSection: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 16 },
  reviewLabel: { fontSize: 12, color: '#666', marginTop: 8 },
  reviewValue: { fontSize: 16, color: '#111', marginBottom: 4 },
  faceMatchSuccess: { color: '#059669', fontSize: 14, marginTop: 12, fontWeight: '600' },
  resultCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 24 },
  successText: { fontSize: 18, color: '#059669', fontWeight: '600', marginBottom: 16, textAlign: 'center' },
  resultLabel: { fontSize: 12, color: '#666', marginTop: 8 },
  resultValue: { fontSize: 16, color: '#111', marginBottom: 4 },
});
