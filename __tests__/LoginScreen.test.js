import React from 'react';
import renderer from 'react-test-renderer';

// Mock AsyncStorage native module for Jest
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock auth context so the screen can render in isolation
jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({
    login: jest.fn(),
    loading: false,
  }),
}));

// Mock health check to avoid real network calls in tests
jest.mock('../src/api/health', () => ({
  checkServerHealth: jest.fn().mockResolvedValue({
    available: true,
    checking: false,
    status: 'Healthy',
  }),
}));

import LoginScreen from '../src/screens/LoginScreen';

describe('LoginScreen', () => {
  it('renders without crashing and matches snapshot', () => {
    const tree = renderer.create(<LoginScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });
});


