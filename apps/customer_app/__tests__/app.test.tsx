import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Phone from '../app/login';

// expo-router needs a running router; stub the hooks for a unit render.
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
}));

const metrics = {
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe('customer app', () => {
  it('renders the phone-number (login) screen', () => {
    render(
      <SafeAreaProvider initialMetrics={metrics}>
        <Phone />
      </SafeAreaProvider>,
    );
    expect(screen.getByText('Enter your mobile number')).toBeTruthy();
  });
});
