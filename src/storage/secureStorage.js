import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'bankingrn.token';
const REFRESH_TOKEN_KEY = 'bankingrn.refreshToken';
const USER_KEY = 'bankingrn.user';

export async function getStoredToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function getStoredRefreshToken() {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function getStoredUser() {
  const raw = await SecureStore.getItemAsync(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function setStoredAuth(token, refreshToken, user) {
  await Promise.all([
    SecureStore.setItemAsync(TOKEN_KEY, token),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
    SecureStore.setItemAsync(USER_KEY, JSON.stringify(user ?? {})),
  ]);
}

export async function clearStoredAuth() {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
  ]);
}

/**
 * Call auth refresh API and persist new token/refreshToken. Returns true if success.
 * Uses direct fetch to avoid circular dependency with api client.
 */
export async function refreshAndStoreTokens() {
  const refreshToken = await getStoredRefreshToken();
  if (!refreshToken) return false;
  // Use dynamic import to avoid circular dependency, but handle test environment
  let getApiBaseUrl;
  try {
    const envModule = await import('../config/env');
    getApiBaseUrl = envModule.getApiBaseUrl || (() => Promise.resolve('https://localhost:7001'));
  } catch {
    getApiBaseUrl = () => Promise.resolve('https://localhost:7001');
  }
  const baseUrl = await getApiBaseUrl();
  const url = `${baseUrl.replace(/\/$/, '')}/api/v1/auth/refresh`;
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
  } catch (_) {
    return false;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.token) return false;
  const user = await getStoredUser();
  await setStoredAuth(data.token, data.refreshToken ?? refreshToken, user);
  return true;
}
