import { submitTransfer, getTransferHistory, mapTransferError } from '../src/api/transfers';
import { apiRequest } from '../src/api/client';
import { getDeviceId } from '../src/storage/deviceId';

jest.mock('../src/api/client');
jest.mock('../src/storage/deviceId');

describe('Transfers API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDeviceId.mockResolvedValue('device-123');
  });

  describe('submitTransfer', () => {
    it('calls API with correct parameters', async () => {
      apiRequest.mockResolvedValue({
        ok: true,
        parsed: { success: true, data: { transactionId: 'txn-123' } },
      });

      await submitTransfer('user-123', 0, 100.0, '233241234567', 'Test transfer', 'device-123');

      expect(apiRequest).toHaveBeenCalledWith('/api/transfers', {
        method: 'POST',
        body: {
          userId: 'user-123',
          type: 0,
          amount: 100.0,
          recipient: '233241234567',
          details: 'Test transfer',
          deviceId: 'device-123',
        },
      });
    });

    it('uses device ID from storage if not provided', async () => {
      apiRequest.mockResolvedValue({ ok: true, parsed: { success: true } });

      await submitTransfer('user-123', 1, 50.0, '233241234567');

      expect(getDeviceId).toHaveBeenCalled();
    });
  });

  describe('getTransferHistory', () => {
    it('calls API with userId and limit', async () => {
      apiRequest.mockResolvedValue({
        ok: true,
        parsed: { success: true, data: [] },
      });

      await getTransferHistory('user-123', 20);

      expect(apiRequest).toHaveBeenCalledWith(
        '/api/transfers/history?userId=user-123&limit=20',
        { method: 'GET' }
      );
    });
  });

  describe('mapTransferError', () => {
    it('maps limit_exceeded error', () => {
      const message = mapTransferError('limit_exceeded', 'Limit exceeded');
      expect(message).toContain('limit');
    });

    it('maps blocked error', () => {
      const message = mapTransferError('blocked', 'Blocked');
      expect(message).toContain('blocked');
    });

    it('returns default message for unknown errors', () => {
      const message = mapTransferError('unknown', null);
      expect(message).toBeTruthy();
    });
  });
});
