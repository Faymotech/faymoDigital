import { apiRequest } from './client';

/**
 * Check credit eligibility: GET /api/credit/eligibility/{ghanaCardNumber}
 * Returns StandardApiResponse<CreditCheckResponse> with:
 * - isEligible: boolean
 * - creditLimit: decimal (GHS)
 * - bureauScore: int (0-900)
 * - riskTier: string (Prime, ThinFile, Delinquent)
 * - message: string
 */
export async function checkCreditEligibility(ghanaCardNumber) {
  const cardNumber = String(ghanaCardNumber).trim();
  if (!cardNumber) {
    return { ok: false, error: 'Ghana Card number is required' };
  }
  const path = `/api/credit/eligibility/${encodeURIComponent(cardNumber)}`;
  const res = await apiRequest(path, { method: 'GET' });
  if (res._logout) return res;
  return res;
}
