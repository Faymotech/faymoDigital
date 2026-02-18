import React from 'react';
import renderer from 'react-test-renderer';
import { mockAuthContext } from './mocks';

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

jest.mock('../src/api/kyc', () => ({
  faceMatch: jest.fn().mockResolvedValue({ ok: true, data: { match: true, score: 0.95 } }),
  submitOnboard: jest.fn().mockResolvedValue({
    ok: true,
    data: { token: 'token-123', refreshToken: 'refresh-123', user: { id: 'user-123' } },
  }),
}));

import OnboardingScreen from '../src/screens/OnboardingScreen';

describe('OnboardingScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const tree = renderer.create(<OnboardingScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('shows KYC form initially', () => {
    const tree = renderer.create(<OnboardingScreen />);
    const instance = tree.root;
    const textElements = instance.findAllByType('Text');
    expect(textElements.some((el) => el.props.children === 'KYC / Onboarding')).toBe(true);
  });
});
