import { apiFetch, apiRequest } from '../src/api/client';
import { getStoredToken, refreshAndStoreTokens, clearStoredAuth } from '../src/storage/secureStorage';
import { getDeviceId } from '../src/storage/deviceId';

jest.mock('../src/storage/secureStorage');
jest.mock('../src/storage/deviceId');
jest.mock('../src/config/env', () => ({
  getApiBaseUrl: jest.fn().mockResolvedValue('https://localhost:7001'),
}));

describe('API Client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    getDeviceId.mockResolvedValue('device-123');
    getStoredToken.mockResolvedValue('token-123');
  });

  describe('apiFetch', () => {
    it('adds Authorization header when token exists', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        status: 200,
        text: jest.fn().mockResolvedValue('{"success": true}'),
      });

      await apiFetch('/api/test');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/test'),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer token-123',
            'X-Device-Id': 'device-123',
            'X-Correlation-ID': expect.any(String),
          }),
        })
      );
    });

    it('skips auth header when skipAuth is true', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        status: 200,
        text: jest.fn().mockResolvedValue('{"success": true}'),
      });

      await apiFetch('/api/test', { skipAuth: true });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.not.objectContaining({
            Authorization: expect.any(String),
          }),
        })
      );
    });

    it('handles 401 by refreshing token and retrying', async () => {
      refreshAndStoreTokens.mockResolvedValue(true);
      global.fetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          text: jest.fn().mockResolvedValue('{"error": "unauthorized"}'),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          text: jest.fn().mockResolvedValue('{"success": true}'),
        });

      const result = await apiFetch('/api/test');

      expect(refreshAndStoreTokens).toHaveBeenCalled();
      expect(global.fetch).toHaveBeenCalledTimes(2);
      expect(result.ok).toBe(true);
    });

    it('triggers logout when refresh fails', async () => {
      refreshAndStoreTokens.mockResolvedValue(false);
      global.fetch.mockResolvedValue({
        ok: false,
        status: 401,
        text: jest.fn().mockResolvedValue('{"error": "unauthorized"}'),
      });

      const result = await apiFetch('/api/test');

      expect(clearStoredAuth).toHaveBeenCalled();
      expect(result._logout).toBe(true);
    });
  });

  describe('apiRequest', () => {
    it('parses StandardApiResponse', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        status: 200,
        text: jest.fn().mockResolvedValue('{"success": true, "data": {"id": "123"}, "message": "OK"}'),
      });

      const result = await apiRequest('/api/test');

      expect(result.parsed).toEqual({
        success: true,
        data: { id: '123' },
        message: 'OK',
        error: null,
      });
    });
  });
});
