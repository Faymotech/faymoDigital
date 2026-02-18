import { apiFetch } from './client';
import { AuthApi } from './types';
import { setStoredAuth, clearStoredAuth } from '../storage/secureStorage';

const AUTH = '/api/v1/auth';

/**
 * Login: POST /api/v1/auth/login with { username, password }.
 * On success stores token, refreshToken, user in secure storage and returns { token, refreshToken, expiresIn, user }.
 */
export async function login(username, password) {
  const res = await apiFetch(`${AUTH}/login`, {
    method: 'POST',
    body: AuthApi.loginRequest(username, password),
    skipAuth: true,
  });
  if (res._logout) return res;
  if (!res.ok) {
    return { ok: false, error: res.data?.error, message: res.data?.message ?? 'Login failed' };
  }
  const { token, refreshToken, expiresIn, user } = res.data ?? {};
  if (!token || !refreshToken || !user) {
    return { ok: false, message: 'Invalid login response' };
  }
  await setStoredAuth(token, refreshToken, user);
  const { registerDevice } = await import('./devices');
  await registerDevice();
  return { ok: true, token, refreshToken, expiresIn, user };
}

/**
 * Logout: call POST /api/v1/auth/logout (Bearer) then clear secure storage.
 */
export async function logout() {
  try {
    await apiFetch(`${AUTH}/logout`, { method: 'POST' });
  } catch (_) {
    // ignore; clear local state anyway
  }
  await clearStoredAuth();
}
