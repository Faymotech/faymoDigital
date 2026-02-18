import React from 'react';
import renderer from 'react-test-renderer';
import { mockAuthContext } from './mocks';

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

import AccountScreen from '../src/screens/AccountScreen';

describe('AccountScreen', () => {
  it('renders without crashing', () => {
    const tree = renderer.create(<AccountScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('displays user information', () => {
    const tree = renderer.create(<AccountScreen />);
    const instance = tree.root;
    const textElements = instance.findAllByType('Text');
    expect(textElements.some((el) => el.props.children === 'Test User')).toBe(true);
  });
});
