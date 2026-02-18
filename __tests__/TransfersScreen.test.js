import React from 'react';
import renderer from 'react-test-renderer';
import { mockAuthContext, mockTransferResponse } from './mocks';

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

jest.mock('../src/api/transfers', () => ({
  submitTransfer: jest.fn().mockResolvedValue({ ok: true, parsed: { success: true, data: mockTransferResponse } }),
  getTransferHistory: jest.fn().mockResolvedValue({
    ok: true,
    parsed: { success: true, data: [mockTransferResponse] },
  }),
  TRANSFER_TYPES: [
    { value: 0, label: 'GIP (Instant)', settlement: 'Instant' },
    { value: 1, label: 'MMI (Mobile Money)', settlement: 'Instant' },
  ],
  mapTransferError: jest.fn((error) => error || 'Transfer failed'),
}));

jest.mock('../src/storage/deviceId', () => ({
  getDeviceId: jest.fn().mockResolvedValue('device-123'),
}));

import TransfersScreen from '../src/screens/TransfersScreen';

describe('TransfersScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const tree = renderer.create(<TransfersScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('shows transfer form initially', () => {
    const tree = renderer.create(<TransfersScreen />);
    const instance = tree.root;
    const textElements = instance.findAllByType('Text');
    expect(textElements.some((el) => el.props.children === 'New transfer')).toBe(true);
  });
});
