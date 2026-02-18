// Shared mocks for tests

export const mockUser = {
  id: 'user-123',
  username: 'testuser',
  fullName: 'Test User',
  email: 'test@example.com',
  roles: ['Customer'],
};

export const mockAuthContext = {
  user: mockUser,
  loading: false,
  authChecked: true,
  isAuthenticated: true,
  login: jest.fn().mockResolvedValue({ ok: true }),
  logout: jest.fn().mockResolvedValue(undefined),
  refreshAuth: jest.fn(),
};

export const mockApiResponse = (data, ok = true) => ({
  ok,
  status: ok ? 200 : 400,
  data,
  parsed: {
    success: ok,
    message: ok ? 'Success' : 'Error',
    data,
    error: ok ? null : 'error_code',
  },
});

export const mockTransferResponse = {
  transactionId: 'txn-123',
  referenceNumber: 'REF-123456',
  type: 'GIP',
  amount: 100.0,
  recipient: '233241234567',
  status: 'SUCCESS',
  date: new Date().toISOString(),
  message: 'Transfer completed successfully',
};

export const mockLoanQuote = {
  principal: 1000,
  totalInterest: 50,
  processingFee: 10,
  totalRepayment: 1060,
  apr: 72.0,
  durationMonths: 1,
  warningMessage: 'Please review terms carefully',
};

export const mockCreditEligibility = {
  isEligible: true,
  creditLimit: 5000.0,
  bureauScore: 750,
  riskTier: 'Prime',
  message: 'You are eligible for credit up to GHS 5,000',
};
