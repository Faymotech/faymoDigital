// Global test setup and mocks

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock expo-secure-store
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

// Mock expo-application
jest.mock('expo-application', () => ({
  getAndroidId: jest.fn().mockResolvedValue('test-android-id'),
  getIosIdForVendorAsync: jest.fn().mockResolvedValue('test-ios-id'),
  nativeApplicationVersion: '1.0.0',
  applicationId: 'com.faymo.mbanking',
}));

// Mock expo-device
jest.mock('expo-device', () => ({
  deviceName: 'Test Device',
  osVersion: '15.0',
  manufacturer: 'Test Manufacturer',
  modelName: 'Test Model',
}));

// Mock expo-text-recognition
jest.mock('expo-text-recognition', () => ({
  recognizeTextAsync: jest.fn(() => Promise.resolve({ text: 'GHA-123456789-0 PIN: 123456' })),
}));

// Mock expo-image-picker
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  launchCameraAsync: jest.fn().mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file://test-selfie.jpg' }],
  }),
  launchImageLibraryAsync: jest.fn().mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file://test-image.jpg' }],
  }),
  MediaTypeOptions: { Images: 'Images' },
}));

// Mock fetch globally
global.fetch = jest.fn();

// Mock expo-constants
jest.mock('expo-constants', () => ({
  default: {
    expoConfig: {
      extra: {
        apiBaseUrl: 'https://localhost:7001',
      },
    },
  },
}));

// Mock Platform
jest.mock('react-native/Libraries/Utilities/Platform', () => ({
  OS: 'ios',
  Version: '15.0',
  select: jest.fn((obj) => obj.ios),
}));

// Mock config/env to avoid dynamic import issues
jest.mock('../src/config/env', () => ({
  getApiBaseUrl: jest.fn().mockResolvedValue('https://localhost:7001'),
  apiBaseUrl: 'https://localhost:7001',
  clearApiBaseUrlCache: jest.fn(),
}));
