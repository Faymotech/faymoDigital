import React from 'react';
import renderer from 'react-test-renderer';
import { mockAuthContext, mockLoanQuote } from './mocks';

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

jest.mock('../src/api/loans', () => ({
  getLoanQuote: jest.fn().mockResolvedValue({
    ok: true,
    parsed: { success: true, data: mockLoanQuote },
  }),
  applyForLoan: jest.fn().mockResolvedValue({
    ok: true,
    parsed: { success: true, data: { applicationId: 'app-123', message: 'Application submitted' } },
  }),
  getLoanHistory: jest.fn().mockResolvedValue({
    ok: true,
    parsed: { success: true, data: [] },
  }),
  repayLoan: jest.fn().mockResolvedValue({
    ok: true,
    parsed: { success: true, message: 'Repayment submitted' },
  }),
}));

jest.mock('../src/storage/deviceId', () => ({
  getDeviceId: jest.fn().mockResolvedValue('device-123'),
}));

import LoansScreen from '../src/screens/LoansScreen';

describe('LoansScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const tree = renderer.create(<LoansScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('shows eligibility tab by default', () => {
    const tree = renderer.create(<LoansScreen />);
    const instance = tree.root;
    const textElements = instance.findAllByType('Text');
    expect(textElements.some((el) => el.props.children === 'Credit Eligibility')).toBe(true);
  });
});
