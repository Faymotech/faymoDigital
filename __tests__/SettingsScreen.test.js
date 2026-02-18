import React from 'react';
import renderer from 'react-test-renderer';
import { mockAuthContext } from './mocks';

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

import SettingsScreen from '../src/screens/SettingsScreen';

describe('SettingsScreen', () => {
  it('renders without crashing', () => {
    const tree = renderer.create(<SettingsScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('shows sign out button', () => {
    const tree = renderer.create(<SettingsScreen />);
    const instance = tree.root;
    const textElements = instance.findAllByType('Text');
    expect(textElements.some((el) => el.props.children === 'Sign out')).toBe(true);
  });
});
