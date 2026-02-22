import { apiRequest } from './client';
import { getDeviceId } from '../storage/deviceId';

/** Transaction types per contract: GIP=0, MMI=1, ACH=2, BILL=3, AIRTIME=6 */
export const TRANSFER_TYPES = [
  { value: 0, label: 'GIP (Instant)', settlement: 'Instant' },
  { value: 1, label: 'MMI (Mobile Money)', settlement: 'Instant' },
  { value: 2, label: 'ACH (Bank)', settlement: 'Within 24 hours' },
  { value: 3, label: 'Bill Payment', settlement: 'Varies' },
  { value: 6, label: 'Airtime', settlement: 'Instant' },
];

/**
 * Submit transfer: POST /api/transfers
 * Body: userId, type, amount, recipient, details?, deviceId?
 */
export async function submitTransfer(userId, type, amount, recipient, details) {
  const deviceId = await getDeviceId();
  const body = {
    userId,
    type,
    amount: Number(amount),
    recipient: String(recipient).trim(),
    details: details ? String(details).trim() : undefined,
    deviceId,
  };
  const res = await apiRequest('/api/transfers', { method: 'POST', body });
  if (res._logout) return res;
  return res;
}

/**
 * Get transfer history: GET /api/transfers/history?userId=&limit=10
 */
export async function getTransferHistory(userId, limit = 10) {
  const path = `/api/transfers/history?userId=${encodeURIComponent(userId)}&limit=${limit}`;
  const res = await apiRequest(path, { method: 'GET' });
  if (res._logout) return res;
  return res;
}

/**
 * Map API error codes to user-friendly messages (BoG: non-technical).
 */
export function mapTransferError(error, message) {
  const code = (error || '').toLowerCase();
  if (code === 'limit_exceeded') return message || 'Amount exceeds your limit. Please try a lower amount or check your daily limit.';
  if (code === 'insufficient_funds') return message || 'Insufficient funds.';
  if (code === 'invalid_account' || code === 'invalid_recipient') return message || 'Invalid recipient. Please check and try again.';
  if (code.includes('blocked')) return message || 'This transfer was blocked for your security. Contact support with your reference if needed.';
  if (code.includes('hold') || code.includes('review')) return message || 'Transfer is under review. You will be notified of the outcome.';
  return message || 'Transfer could not be completed. Please try again or contact support.';
}
