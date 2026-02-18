import { apiRequest } from './client';
import { getDeviceId } from '../storage/deviceId';

const LOANS = '/api/mobile/loans';
const TRANSACTIONS = '/api/mobile/transactions';

/**
 * Get loan quote (truth-in-lending): POST /api/mobile/loans/quote
 * Body: userId, amount, durationMonths
 */
export async function getLoanQuote(userId, amount, durationMonths) {
  const res = await apiRequest(`${LOANS}/quote`, {
    method: 'POST',
    body: { userId, amount: Number(amount), durationMonths: Number(durationMonths) },
  });
  if (res._logout) return res;
  return res;
}

/**
 * Submit loan application: POST /api/mobile/loans/apply
 * Body: userId, amount, durationMonths, deviceId?
 */
export async function applyForLoan(userId, amount, durationMonths, deviceId = null) {
  const body = {
    userId,
    amount: Number(amount),
    durationMonths: Number(durationMonths),
    deviceId: deviceId || undefined,
  };
  const res = await apiRequest(`${LOANS}/apply`, { method: 'POST', body });
  if (res._logout) return res;
  return res;
}

/**
 * Get loan history: GET /api/mobile/loans/history?userId=
 */
export async function getLoanHistory(userId) {
  const path = `${LOANS}/history?userId=${encodeURIComponent(userId)}`;
  const res = await apiRequest(path, { method: 'GET' });
  if (res._logout) return res;
  return res;
}

/**
 * Repay loan: POST /api/mobile/transactions/repay
 * Body: loanId, amount, sourceAccount?
 */
export async function repayLoan(loanId, amount, sourceAccount = null) {
  const body = {
    loanId,
    amount: Number(amount),
    sourceAccount: sourceAccount || undefined,
  };
  const res = await apiRequest(`${TRANSACTIONS}/repay`, { method: 'POST', body });
  if (res._logout) return res;
  return res;
}
