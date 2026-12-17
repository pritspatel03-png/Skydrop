import { render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Splash from '../app/index';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('../lib/auth', () => ({ bootstrap: async () => null }));

it('opens phone sign-in directly after a signed-out splash', async () => {
  render(
    <SafeAreaProvider initialMetrics={{ insets: { top: 0, left: 0, bottom: 0, right: 0 },
      frame: { x: 0, y: 0, width: 390, height: 844 } }}>
      <Splash />
    </SafeAreaProvider>,
  );
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
  expect(mockReplace).toHaveBeenCalledTimes(1);
});
