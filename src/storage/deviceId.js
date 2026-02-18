import * as Application from 'expo-application';
import * as SecureStore from 'expo-secure-store';

const DEVICE_ID_KEY = 'bankingrn.deviceId';

/**
 * Stable device ID for X-Device-Id: use platform id where available, else stored UUID.
 */
export async function getDeviceId() {
  try {
    if (Application.getAndroidId) {
      const androidId = await Application.getAndroidId();
      if (androidId) return androidId;
    }
  } catch (_) {}
  try {
    const iosId = await Application.getIosIdForVendorAsync?.();
    if (iosId) return iosId;
  } catch (_) {}
  let stored = await SecureStore.getItemAsync(DEVICE_ID_KEY);
  if (!stored) {
    const { v4: uuidv4 } = await import('uuid');
    stored = uuidv4();
    await SecureStore.setItemAsync(DEVICE_ID_KEY, stored);
  }
  return stored;
}
