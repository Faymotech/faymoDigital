import { login, logout } from '../src/api/auth';
import { setStoredAuth, clearStoredAuth } from '../src/storage/secureStorage';
import { apiFetch } from '../src/api/client';

jest.mock('../src/storage/secureStorage');
jest.mock('../src/api/client');
jest.mock('../src/api/devices', () => ({
  registerDevice: jest.fn().mockResolvedValue({ ok: true }),
}));

describe('Auth API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('successfully logs in and stores auth', async () => {
      const mockResponse = {
        ok: true,
        data: {
          token: 'token-123',
          refreshToken: 'refresh-123',
          expiresIn: 28800,
          user: { id: 'user-123', username: 'testuser', fullName: 'Test User' },
        },
      };
      apiFetch.mockResolvedValue(mockResponse);

      const result = await login('testuser', 'password123');

      expect(apiFetch).toHaveBeenCalledWith('/api/v1/auth/login', {
        method: 'POST',
        body: { username: 'testuser', password: 'password123' },
        skipAuth: true,
      });
      expect(setStoredAuth).toHaveBeenCalledWith('token-123', 'refresh-123', mockResponse.data.user);
      expect(result.ok).toBe(true);
    });

    it('returns error on failed login', async () => {
      apiFetch.mockResolvedValue({
        ok: false,
        data: { error: 'invalid_credentials', message: 'Invalid username or password' },
      });

      const result = await login('wrong', 'wrong');

      expect(result.ok).toBe(false);
      expect(result.message).toBe('Invalid username or password');
      expect(setStoredAuth).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('calls logout endpoint and clears storage', async () => {
      apiFetch.mockResolvedValue({ ok: true });

      await logout();

      expect(apiFetch).toHaveBeenCalledWith('/api/v1/auth/logout', { method: 'POST' });
      expect(clearStoredAuth).toHaveBeenCalled();
    });

    it('clears storage even if logout endpoint fails', async () => {
      apiFetch.mockRejectedValue(new Error('Network error'));

      await logout();

      expect(clearStoredAuth).toHaveBeenCalled();
    });
  });
});
