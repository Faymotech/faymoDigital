import { getApiBaseUrl } from '../config/env';
import { getStoredToken, refreshAndStoreTokens, clearStoredAuth } from '../storage/secureStorage';
import { getDeviceId } from '../storage/deviceId';
import { parseStandardResponse } from './types';

const JSON_TYPE = 'application/json';

let globalOnLogout = null;
export function setGlobalOnLogout(fn) {
  globalOnLogout = fn;
}

let globalMarkActivity = null;
export function setGlobalMarkActivity(fn) {
  globalMarkActivity = fn;
}

function generateCorrelationId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Build headers for Banking.API: Authorization, X-Device-Id, X-Correlation-ID, Content-Type.
 * Token is read from secure storage when needed.
 */
async function buildHeaders(options = {}) {
  const { skipAuth = false, correlationId = generateCorrelationId() } = options;
  const deviceId = await getDeviceId();
  const headers = {
    'Content-Type': JSON_TYPE,
    Accept: JSON_TYPE,
    'X-Device-Id': deviceId,
    'X-Correlation-ID': correlationId,
  };
  if (!skipAuth) {
    const token = await getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Call POST /api/v1/auth/refresh with refreshToken and retry the original request with new token.
 */
async function tryRefreshAndRetry(originalFetchFn) {
  const refreshed = await refreshAndStoreTokens();
  if (!refreshed) {
    await clearStoredAuth();
    globalOnLogout?.();
    return { _logout: true };
  }
  return originalFetchFn();
}

/**
 * Fetch wrapper: base URL, headers, 401 → refresh → retry; on refresh failure signals logout.
 */
export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, skipAuth = false } = options;
  const baseUrl = await getApiBaseUrl();
  const url = `${baseUrl.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
  const correlationId = generateCorrelationId();

  const doRequest = async () => {
    const headers = await buildHeaders({ skipAuth, correlationId });
    const config = { method, headers };
    if (body != null && method !== 'GET') {
      config.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    const res = await fetch(url, config);
    if (res.status === 401 && !skipAuth) {
      const retryResult = await tryRefreshAndRetry(() => apiFetch(path, options));
      if (retryResult?._logout) return retryResult;
      return retryResult;
    }
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { message: text || res.statusText };
    }
    if (!skipAuth) globalMarkActivity?.();
    return { ok: res.ok, status: res.status, data };
  };

  return doRequest();
}

/**
 * Call API and return parsed StandardApiResponse; throws on network/logic errors if you need.
 */
export async function apiRequest(path, options = {}) {
  const result = await apiFetch(path, options);
  if (result._logout) return result;
  const parsed = parseStandardResponse(result.data);
  return { ...result, parsed };
}
