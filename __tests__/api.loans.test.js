import { getLoanQuote, applyForLoan, getLoanHistory, repayLoan } from '../src/api/loans';
import { apiRequest } from '../src/api/client';
import { getDeviceId } from '../src/storage/deviceId';

jest.mock('../src/api/client');
jest.mock('../src/storage/deviceId');

describe('Loans API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDeviceId.mockResolvedValue('device-123');
  });

  describe('getLoanQuote', () => {
    it('calls API with userId, amount, and duration', async () => {
      apiRequest.mockResolvedValue({
        ok: true,
        parsed: { success: true, data: { principal: 1000, totalRepayment: 1060 } },
      });

      await getLoanQuote('user-123', 1000, 1);

      expect(apiRequest).toHaveBeenCalledWith('/api/mobile/loans/quote', {
        method: 'POST',
        body: { userId: 'user-123', amount: 1000, durationMonths: 1 },
      });
    });
  });

  describe('applyForLoan', () => {
    it('calls API with deviceId when provided', async () => {
      apiRequest.mockResolvedValue({
        ok: true,
        parsed: { success: true, data: { applicationId: 'app-123' } },
      });

      await applyForLoan('user-123', 1000, 1, 'device-123');

      expect(apiRequest).toHaveBeenCalledWith('/api/mobile/loans/apply', {
        method: 'POST',
        body: {
          userId: 'user-123',
          amount: 1000,
          durationMonths: 1,
          deviceId: 'device-123',
        },
      });
    });
  });

  describe('getLoanHistory', () => {
    it('calls API with userId', async () => {
      apiRequest.mockResolvedValue({
        ok: true,
        parsed: { success: true, data: [] },
      });

      await getLoanHistory('user-123');

      expect(apiRequest).toHaveBeenCalledWith('/api/mobile/loans/history?userId=user-123', {
        method: 'GET',
      });
    });
  });

  describe('repayLoan', () => {
    it('calls API with loanId, amount, and optional sourceAccount', async () => {
      apiRequest.mockResolvedValue({
        ok: true,
        parsed: { success: true, data: { transactionId: 'txn-123' } },
      });

      await repayLoan('loan-123', 100.0, 'acc-456');

      expect(apiRequest).toHaveBeenCalledWith('/api/mobile/transactions/repay', {
        method: 'POST',
        body: {
          loanId: 'loan-123',
          amount: 100.0,
          sourceAccount: 'acc-456',
        },
      });
    });
  });
});
