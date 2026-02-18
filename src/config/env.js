import Constants from 'expo-constants';
import { getStoredApiBaseUrl } from '../storage/configStorage';

const extra = Constants.expoConfig?.extra ?? {};
const defaultBaseUrl = extra.apiBaseUrl || 'https://localhost:7001';

// Read from storage (override) or use default from config
let cachedUrl = null;
export async function getApiBaseUrl() {
  if (cachedUrl !== null) return cachedUrl;
  const stored = await getStoredApiBaseUrl();
  cachedUrl = stored || defaultBaseUrl;
  return cachedUrl;
}

// For synchronous access (fallback to default)
export const apiBaseUrl = defaultBaseUrl;

// Clear cache when URL changes
export function clearApiBaseUrlCache() {
  cachedUrl = null;
}
