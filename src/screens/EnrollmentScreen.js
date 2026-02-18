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
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { initiateEnrollment, completeEnrollment } from '../api/enrollment';
import { setStoredAuth } from '../storage/secureStorage';
import { useAuth } from '../auth/AuthContext';
import { BrandingHeader, BrandingFooter } from '../components/Branding';
import { extractOcrPin, extractGhanaCardNumber } from '../services/ocrService';

const STEPS = { phone: 1, otp: 2, account: 3 };

export default function EnrollmentScreen({ onEnrollSuccess, onCancel }) {
  const { login: authLogin } = useAuth();
  const [step, setStep] = useState(STEPS.phone);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [ghanaCardNumber, setGhanaCardNumber] = useState('');
  const [cardImageUri, setCardImageUri] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [customerInfo, setCustomerInfo] = useState(null);
  const [otpId, setOtpId] = useState(null);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Camera permission is needed to capture card photo.');
      return false;
    }
    return true;
  };

  const pickCardImage = async (source) => {
    try {
      let result;
      if (source === 'camera') {
        const hasPermission = await requestPermissions();
        if (!hasPermission) return;
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setCardImageUri(imageUri);
        
        // Extract card number and PIN using OCR
        setLoading(true);
        try {
          const [extractedCardNumber, extractedPin] = await Promise.all([
            extractGhanaCardNumber(imageUri),
            extractOcrPin(imageUri),
          ]);
          
          if (extractedCardNumber && !ghanaCardNumber.trim()) {
            setGhanaCardNumber(extractedCardNumber);
            Alert.alert('Card Number Detected', `Extracted: ${extractedCardNumber}`);
          }
          
          if (extractedPin) {
            Alert.alert('PIN Detected', 'OCR PIN extracted from card image');
          } else {
            Alert.alert('OCR Notice', 'Could not extract PIN from image. Please ensure the card is clear and well-lit.');
          }
        } catch (ocrError) {
          console.error('OCR error:', ocrError);
          Alert.alert('OCR Error', 'Could not process card image. You can still proceed with manual entry.');
        } finally {
          setLoading(false);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture/select image');
    }
  };

  const handleLookup = async () => {
    const phone = phoneNumber.trim();
    const card = ghanaCardNumber.trim();
    
    if (!phone) {
      Alert.alert('Error', 'Please enter your phone number.');
      return;
    }
    if (!cardImageUri) {
      Alert.alert('Error', 'Please capture or select a photo of your Ghana Card.');
      return;
    }
    
    setLoading(true);
    try {
      const res = await initiateEnrollment(phone, card || null, cardImageUri);
      // API returns { success, message, otpId, expiresAt, customerId } directly
      const responseData = res.data || {};
      if (res.ok && responseData.success) {
        setOtpId(responseData.otpId);
        setCustomerInfo({ phoneNumber: phone, ghanaCardNumber: card, customerId: responseData.customerId });
        setStep(STEPS.otp);
        Alert.alert('OTP Sent', responseData.message || 'OTP code has been sent to your phone number.');
      } else {
        const errorMsg = responseData.message || responseData.error || 'Could not find customer with this phone number.';
        Alert.alert('Verification failed', errorMsg);
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const code = otpCode.trim();
    if (!code || code.length !== 6) {
      Alert.alert('Error', 'Please enter the 6-digit OTP code.');
      return;
    }
    setStep(STEPS.account);
  };

  const handleComplete = async () => {
    const u = username.trim();
    const p = password;
    const cp = confirmPassword;

    if (!u || !p || !cp) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    if (p.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters.');
      return;
    }
    if (p !== cp) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await completeEnrollment(phoneNumber, otpCode, u, p, ghanaCardNumber);
      if (res._logout) return;
      // API returns { success, message, token, refreshToken, expiresIn, user } directly
      const responseData = res.data || {};
      if (res.ok && responseData.success) {
        const token = responseData.token;
        const refreshToken = responseData.refreshToken;
        const user = responseData.user;
        if (token && refreshToken && user) {
          await setStoredAuth(token, refreshToken, user);
          // Register device after successful enrollment
          const { registerDevice } = await import('../api/devices');
          await registerDevice();
          Alert.alert('Success', responseData.message || 'Enrollment completed! You are now logged in.', [
            { text: 'OK', onPress: () => onEnrollSuccess?.() },
          ]);
        } else {
          Alert.alert('Error', 'Invalid response from server.');
        }
      } else {
        const errorMsg = responseData.message || 'Could not complete enrollment.';
        Alert.alert('Enrollment failed', errorMsg);
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  if (step === STEPS.account) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.form}>
            <BrandingHeader />
            <Text style={styles.title}>Create App Account</Text>
            <Text style={styles.description}>
              Create your username and password to access the mobile banking app.
            </Text>
            <Text style={styles.label}>Username *</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Choose a username"
              placeholderTextColor="#888"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
            <Text style={styles.label}>Password *</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="At least 8 characters"
              placeholderTextColor="#888"
              secureTextEntry
              editable={!loading}
            />
            <Text style={styles.label}>Confirm Password *</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter password"
              placeholderTextColor="#888"
              secureTextEntry
              editable={!loading}
            />
            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleComplete}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Complete Enrollment</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkButton} onPress={() => setStep(STEPS.otp)}>
              <Text style={styles.linkText}>Back</Text>
            </TouchableOpacity>
            <BrandingFooter style={styles.brandingFooter} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  if (step === STEPS.otp) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.form}>
            <BrandingHeader />
            <Text style={styles.title}>Verify OTP</Text>
            <Text style={styles.description}>
              Enter the 6-digit code sent to {phoneNumber}
            </Text>
            <Text style={styles.label}>OTP Code *</Text>
            <TextInput
              style={styles.input}
              value={otpCode}
              onChangeText={setOtpCode}
              placeholder="000000"
              placeholderTextColor="#888"
              keyboardType="number-pad"
              maxLength={6}
              editable={!loading}
            />
            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleVerifyOtp}
              disabled={loading || otpCode.length !== 6}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify & Continue</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkButton} onPress={() => setStep(STEPS.phone)}>
              <Text style={styles.linkText}>Back</Text>
            </TouchableOpacity>
            <BrandingFooter style={styles.brandingFooter} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          <BrandingHeader />
          <Text style={styles.title}>Enroll Existing Customer</Text>
          <Text style={styles.description}>
            Already a customer? Enter your phone number and capture a photo of your Ghana Card. We'll extract the PIN automatically.
          </Text>
          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="+233241234567 or 0241234567"
            placeholderTextColor="#888"
            keyboardType="phone-pad"
            editable={!loading}
          />
          <Text style={styles.label}>Ghana Card Number (Optional)</Text>
          <TextInput
            style={styles.input}
            value={ghanaCardNumber}
            onChangeText={setGhanaCardNumber}
            placeholder="GHA-123456789-0 (will be extracted from image if not provided)"
            placeholderTextColor="#888"
            autoCapitalize="characters"
            editable={!loading}
          />
          <Text style={styles.label}>Ghana Card Photo *</Text>
          {cardImageUri ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: cardImageUri }} style={styles.cardImage} />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => setCardImageUri(null)}
                disabled={loading}
              >
                <Text style={styles.removeImageText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imageButtons}>
              <TouchableOpacity
                style={styles.imageButton}
                onPress={() => pickCardImage('camera')}
                disabled={loading}
              >
                <Text style={styles.imageButtonText}>📷 Capture Card</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.imageButton}
                onPress={() => pickCardImage('library')}
                disabled={loading}
              >
                <Text style={styles.imageButtonText}>🖼️ Select from Gallery</Text>
              </TouchableOpacity>
            </View>
          )}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLookup}
            disabled={loading || !phoneNumber.trim() || !cardImageUri}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify & Send OTP</Text>}
          </TouchableOpacity>
          {onCancel && (
            <TouchableOpacity style={styles.linkButton} onPress={onCancel}>
              <Text style={styles.linkText}>Cancel</Text>
            </TouchableOpacity>
          )}
          <BrandingFooter style={styles.brandingFooter} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContent: { padding: 24, paddingBottom: 48 },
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
  title: { fontSize: 22, fontWeight: '600', marginBottom: 8, color: '#111' },
  description: { fontSize: 14, color: '#666', marginBottom: 20, lineHeight: 20 },
  label: { fontSize: 14, color: '#333', marginBottom: 6, fontWeight: '500' },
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
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  linkButton: { padding: 12, alignItems: 'center', marginTop: 8 },
  linkText: { color: '#2563eb', fontSize: 14 },
  brandingFooter: { marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  imageButtons: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  imageButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#2563eb',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  imageButtonText: { color: '#2563eb', fontSize: 14, fontWeight: '500' },
  imageContainer: { marginBottom: 14 },
  cardImage: { width: '100%', height: 200, borderRadius: 8, marginBottom: 8 },
  removeImageButton: {
    padding: 8,
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: 6,
  },
  removeImageText: { color: '#dc2626', fontSize: 14 },
});
