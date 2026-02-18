import { getApiBaseUrl } from '../config/env';

const ENROLL = '/api/v1/auth/enroll';

/**
 * Initiate enrollment: POST /api/v1/auth/enroll/initiate
 * FormData: { phoneNumber, ghanaCardNumber?, cardImage (file) }
 * Returns: { success, message, otpId, expiresAt, customerId }
 */
export async function initiateEnrollment(phoneNumber, ghanaCardNumber = null, cardImageUri = null) {
  const baseUrl = await getApiBaseUrl();
  const url = `${baseUrl.replace(/\/$/, '')}${ENROLL}/initiate`;
  
  const formData = new FormData();
  formData.append('phoneNumber', String(phoneNumber).trim());
  if (ghanaCardNumber) {
    formData.append('ghanaCardNumber', String(ghanaCardNumber).trim());
  }
  if (cardImageUri) {
    const filename = cardImageUri.split('/').pop() || 'card.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    formData.append('cardImage', {
      uri: cardImageUri,
      type,
      name: filename,
    });
  }
  
  const res = await fetch(url, {
    method: 'POST',
    body: formData,
    headers: {
      Accept: 'application/json',
    },
  });
  
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || res.statusText };
  }
  
  return { ok: res.ok, status: res.status, data };
}

/**
 * Complete enrollment: POST /api/v1/auth/enroll/complete
 * Body: { phoneNumber, otpCode, username, password, ghanaCardNumber? }
 * Returns: { success, token, refreshToken, expiresIn, user }
 */
export async function completeEnrollment(phoneNumber, otpCode, username, password, ghanaCardNumber = null) {
  const baseUrl = await getApiBaseUrl();
  const url = `${baseUrl.replace(/\/$/, '')}${ENROLL}/complete`;
  
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      phoneNumber: String(phoneNumber).trim(),
      otpCode: String(otpCode).trim(),
      username: String(username).trim(),
      password: String(password),
      ghanaCardNumber: ghanaCardNumber ? String(ghanaCardNumber).trim() : null,
    }),
  });
  
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || res.statusText };
  }
  
  return { ok: res.ok, status: res.status, data };
}
