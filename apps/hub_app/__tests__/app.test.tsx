import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from '../app/login';

describe('hub app', () => {
  it('renders the login screen title', () => {
    render(
      <SafeAreaProvider
        initialMetrics={{ insets: { top: 0, left: 0, right: 0, bottom: 0 }, frame: { x: 0, y: 0, width: 800, height: 1200 } }}
      >
        <Login />
      </SafeAreaProvider>,
    );
    expect(screen.getByText('Sign in to the hub')).toBeTruthy();
  });
});
