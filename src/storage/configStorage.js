import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL_KEY = 'bankingrn.apiBaseUrl';

/**
 * Get stored API base URL override (for dev/testing).
 */
export async function getStoredApiBaseUrl() {
  try {
    return await AsyncStorage.getItem(API_BASE_URL_KEY);
  } catch {
    return null;
  }
}

/**
 * Set API base URL override. Pass null to clear and use default.
 */
export async function setStoredApiBaseUrl(url) {
  try {
    if (url && url.trim()) {
      await AsyncStorage.setItem(API_BASE_URL_KEY, url.trim());
    } else {
      await AsyncStorage.removeItem(API_BASE_URL_KEY);
    }
  } catch (e) {
    console.error('Failed to save API base URL:', e);
  }
}
