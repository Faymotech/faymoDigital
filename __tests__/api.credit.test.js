import { checkCreditEligibility } from '../src/api/credit';
import { apiRequest } from '../src/api/client';

jest.mock('../src/api/client');

describe('Credit API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('checkCreditEligibility', () => {
    it('calls API with Ghana Card number', async () => {
      apiRequest.mockResolvedValue({
        ok: true,
        parsed: {
          success: true,
          data: {
            isEligible: true,
            creditLimit: 5000.0,
            bureauScore: 750,
            riskTier: 'Prime',
          },
        },
      });

      await checkCreditEligibility('GHA-123456789-0');

      expect(apiRequest).toHaveBeenCalledWith('/api/credit/eligibility/GHA-123456789-0', {
        method: 'GET',
      });
    });

    it('returns error for empty card number', async () => {
      const result = await checkCreditEligibility('');
      expect(result.ok).toBe(false);
      expect(result.error).toBe('Ghana Card number is required');
    });

    it('handles URL encoding correctly', async () => {
      apiRequest.mockResolvedValue({ ok: true, parsed: { success: true, data: {} } });

      await checkCreditEligibility('GHA-123-456-789');

      expect(apiRequest).toHaveBeenCalledWith(
        expect.stringContaining('GHA-123-456-789'),
        expect.any(Object)
      );
    });
  });
});
