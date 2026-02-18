import { getApiBaseUrl } from '../config/env';

/**
 * KYC onboarding and face-match (multipart). Base URL from config.
 */

/**
 * Face match: POST /api/mobile/face-match
 * Multipart: selfie (file), cardPhoto (file)
 * Returns { match: boolean, score?: number }
 */
export async function faceMatch(selfieUri, cardPhotoUri) {
  const formData = new FormData();
  formData.append('selfie', {
    uri: selfieUri,
    type: 'image/jpeg',
    name: 'selfie.jpg',
  });
  formData.append('cardPhoto', {
    uri: cardPhotoUri,
    type: 'image/jpeg',
    name: 'card.jpg',
  });
  const token = await (await import('../storage/secureStorage')).getStoredToken();
  const baseUrl = await getApiBaseUrl();
  const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  // Do not set Content-Type; fetch sets multipart/form-data with boundary
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/api/mobile/face-match`, {
    method: 'POST',
    headers,
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

/**
 * Onboard: POST /api/mobile/onboard
 * Multipart: kyc (JSON string), cardFront?, cardBack?, selfie?
 * KYC payload: { phoneNumber, fullName, ghanaCardNumber, dateOfBirth?, ... }
 */
export async function submitOnboard(kycPayload, cardFrontUri, cardBackUri, selfieUri) {
  const formData = new FormData();
  formData.append('kyc', JSON.stringify(kycPayload));
  if (cardFrontUri) {
    formData.append('cardFront', { uri: cardFrontUri, type: 'image/jpeg', name: 'cardFront.jpg' });
  }
  if (cardBackUri) {
    formData.append('cardBack', { uri: cardBackUri, type: 'image/jpeg', name: 'cardBack.jpg' });
  }
  if (selfieUri) {
    formData.append('selfie', { uri: selfieUri, type: 'image/jpeg', name: 'selfie.jpg' });
  }
  const token = await (await import('../storage/secureStorage')).getStoredToken();
  const baseUrl = await getApiBaseUrl();
  const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/api/mobile/onboard`, {
    method: 'POST',
    headers,
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}
