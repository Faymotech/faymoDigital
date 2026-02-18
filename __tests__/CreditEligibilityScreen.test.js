import React from 'react';
import renderer from 'react-test-renderer';
import { mockCreditEligibility } from './mocks';

jest.mock('../src/api/credit', () => ({
  checkCreditEligibility: jest.fn().mockResolvedValue({
    ok: true,
    parsed: { success: true, data: mockCreditEligibility },
  }),
}));

import CreditEligibilityScreen from '../src/screens/CreditEligibilityScreen';

describe('CreditEligibilityScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const tree = renderer.create(<CreditEligibilityScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('shows input field for Ghana Card number', () => {
    const tree = renderer.create(<CreditEligibilityScreen />);
    const instance = tree.root;
    const inputs = instance.findAllByType('TextInput');
    expect(inputs.length).toBeGreaterThan(0);
  });
});
