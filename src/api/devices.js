import { Platform } from 'react-native';
import * as Application from 'expo-application';
import { apiFetch } from './client';
import { getDeviceId } from '../storage/deviceId';

/**
 * Build device registration payload for POST /api/v1/devices/register.
 * Uses getDeviceId(), Platform, and expo-application for app version.
 */
async function buildDevicePayload() {
  const deviceId = await getDeviceId();
  const platform = Platform.OS === 'ios' ? 'iOS' : 'Android';
  let deviceName = 'BankingRN Mobile';
  let osVersion = '';
  let manufacturer = null;
  let model = null;
  try {
    const { default: Device } = await import('expo-device');
    if (Device?.deviceName) deviceName = Device.deviceName;
    if (Device?.osVersion) osVersion = String(Device.osVersion);
    if (Device?.manufacturer) manufacturer = Device.manufacturer;
    if (Device?.modelName) model = Device.modelName;
  } catch (_) {}
  if (!osVersion) osVersion = Platform.Version ? String(Platform.Version) : '1.0';
  const appVersion = Application.nativeApplicationVersion ?? Application.applicationId ?? '1.0.0';
  return {
    deviceId,
    deviceName,
    platform,
    osVersion,
    appVersion,
    manufacturer: manufacturer ?? undefined,
    model: model ?? undefined,
  };
}

/**
 * Register device with Banking.API after login. Call once per session after auth.
 */
export async function registerDevice() {
  const body = await buildDevicePayload();
  const res = await apiFetch('/api/v1/devices/register', {
    method: 'POST',
    body,
  });
  if (res._logout) return res;
  return { ok: res.ok, data: res.data };
}
