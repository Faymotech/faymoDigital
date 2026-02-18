import * as SecureStore from 'expo-secure-store';
import {
  getStoredToken,
  getStoredRefreshToken,
  getStoredUser,
  setStoredAuth,
  clearStoredAuth,
  refreshAndStoreTokens,
} from '../src/storage/secureStorage';

jest.mock('expo-secure-store');
jest.mock('../src/config/env', () => ({
  getApiBaseUrl: jest.fn().mockResolvedValue('https://localhost:7001'),
}));

describe('Secure Storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getStoredToken', () => {
    it('retrieves token from secure store', async () => {
      SecureStore.getItemAsync.mockResolvedValue('token-123');

      const token = await getStoredToken();

      expect(SecureStore.getItemAsync).toHaveBeenCalledWith('bankingrn.token');
      expect(token).toBe('token-123');
    });
  });

  describe('getStoredUser', () => {
    it('parses JSON user data', async () => {
      const userData = { id: 'user-123', username: 'testuser' };
      SecureStore.getItemAsync.mockResolvedValue(JSON.stringify(userData));

      const user = await getStoredUser();

      expect(user).toEqual(userData);
    });

    it('returns null for invalid JSON', async () => {
      SecureStore.getItemAsync.mockResolvedValue('invalid-json');

      const user = await getStoredUser();

      expect(user).toBeNull();
    });
  });

  describe('setStoredAuth', () => {
    it('stores token, refreshToken, and user', async () => {
      const user = { id: 'user-123', username: 'testuser' };

      await setStoredAuth('token-123', 'refresh-123', user);

      expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(3);
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('bankingrn.token', 'token-123');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('bankingrn.refreshToken', 'refresh-123');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'bankingrn.user',
        JSON.stringify(user)
      );
    });
  });

  describe('clearStoredAuth', () => {
    it('removes all auth data', async () => {
      await clearStoredAuth();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(3);
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('bankingrn.token');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('bankingrn.refreshToken');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('bankingrn.user');
    });
  });

  describe('refreshAndStoreTokens', () => {
    beforeEach(() => {
      // Mock the config/env module
      jest.doMock('../src/config/env', () => ({
        getApiBaseUrl: jest.fn().mockResolvedValue('https://localhost:7001'),
      }));
    });

    it('calls refresh endpoint and updates tokens', async () => {
      const { getStoredUser } = require('../src/storage/secureStorage');
      SecureStore.getItemAsync
        .mockResolvedValueOnce('refresh-token-123') // for getStoredRefreshToken
        .mockResolvedValueOnce(JSON.stringify({ id: 'user-123' })); // for getStoredUser
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          token: 'new-token-123',
          refreshToken: 'new-refresh-123',
        }),
      });
      SecureStore.setItemAsync.mockResolvedValue(undefined);

      const result = await refreshAndStoreTokens();

      expect(global.fetch).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('returns false when refresh token is missing', async () => {
      SecureStore.getItemAsync.mockResolvedValue(null);

      const result = await refreshAndStoreTokens();

      expect(result).toBe(false);
    });
  });
});
