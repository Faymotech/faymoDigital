import React from 'react';
import renderer from 'react-test-renderer';
import { mockAuthContext, mockUser } from './mocks';

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

import DashboardScreen from '../src/screens/DashboardScreen';

describe('DashboardScreen', () => {
  it('renders without crashing', () => {
    const tree = renderer.create(<DashboardScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('displays user name', () => {
    const tree = renderer.create(<DashboardScreen />);
    const instance = tree.root;
    expect(instance.findByType('Text').props.children).toContain('Test User');
  });
});
