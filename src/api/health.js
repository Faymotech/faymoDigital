import { getApiBaseUrl } from '../config/env';

/**
 * Check if Banking.API server is available.
 * Uses GET /api/health (no auth required).
 */
export async function checkServerHealth() {
  const baseUrl = await getApiBaseUrl();
  const url = `${baseUrl.replace(/\/$/, '')}/api/health`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      return { available: true, status: data.status || 'healthy', timestamp: data.timestamp };
    }
    return { available: false, status: 'unhealthy', error: `HTTP ${res.status}` };
  } catch (error) {
    if (error.name === 'AbortError') {
      return { available: false, status: 'timeout', error: 'Request timed out' };
    }
    return { available: false, status: 'unreachable', error: error.message || 'Network error' };
  }
}
