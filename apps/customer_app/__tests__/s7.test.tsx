// Sprint 7 customer screens: talk to order, kite season, waiting for a charged drone.
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Talk from '../app/talk';
import { BatteryWaitView } from '../components/BatteryWaitView';
import { KiteChoice } from '../components/KiteChoice';
import { sendMessage, applyChanges } from '../lib/assistant';
import { useAppStore } from '../lib/store';

const mockRecorder = { record: jest.fn(), stop: jest.fn(), prepareToRecordAsync: jest.fn(), uri: 'file:///m.m4a' };
jest.mock('expo-audio', () => ({
  AudioModule: { requestRecordingPermissionsAsync: jest.fn(async () => ({ granted: true })) },
  RecordingPresets: { HIGH_QUALITY: {} },
  setAudioModeAsync: jest.fn(),
  useAudioRecorder: () => mockRecorder,
  useAudioRecorderState: () => ({ durationMillis: 2000, metering: -20 }),
  useAudioPlayer: () => ({ play: jest.fn(), pause: jest.fn(), replace: jest.fn() }),
  useAudioPlayerStatus: () => ({ playing: false }),
}));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));
jest.mock('lucide-react-native', () => ({ BatteryCharging: () => null }));
jest.mock('../lib/assistant', () => ({ sendMessage: jest.fn(), applyChanges: jest.fn(), audioUrl: (p: string) => p }));

const metrics = { insets: { top: 0, left: 0, right: 0, bottom: 0 }, frame: { x: 0, y: 0, width: 390, height: 844 } };
const show = (node: React.ReactElement) => render(<SafeAreaProvider initialMetrics={metrics}>{node}</SafeAreaProvider>);
const reply = (over: object) => ({
  session_id: 'as_1', transcript: 'add milk', reply_text: 'Added milk.', reply_audio_url: null,
  cart_changes: [], actions: [], needs_pharmacist: false, refused: false, ...over,
});

async function type(message: string) {
  if (!screen.queryByLabelText('Type instead…')) await act(async () => fireEvent.press(screen.getByText('Type instead')));
  const input = screen.getByLabelText('Type instead…');
  await act(async () => fireEvent.changeText(input, message));
  await act(async () => fireEvent(screen.getByLabelText('Type instead…'), 'submitEditing'));
}

beforeEach(() => {
  jest.clearAllMocks();
  useAppStore.setState({ cart: [] });
});

describe('talk to order', () => {
  it('shows the reply and applies the cart change', async () => {
    const changes = [{ op: 'add', product_id: 'prd_1', qty: 2 }];
    jest.mocked(sendMessage).mockResolvedValue(reply({ cart_changes: changes }) as never);
    jest.mocked(applyChanges).mockImplementation(async () => {
      useAppStore.setState({ cart: [{ product_id: 'prd_1', name: 'Milk', price_paise: 3000, qty: 2 }] });
    });
    await show(<Talk />);
    await type('add milk');
    expect(await screen.findByText('Added milk.')).toBeTruthy();
    expect(applyChanges).toHaveBeenCalledWith(changes);
    expect(screen.getByText('2 × ₹30')).toBeTruthy();
    expect(screen.getByText('View cart, ₹60')).toBeTruthy();
  });

  it('offers a pharmacist after a refusal', async () => {
    jest.mocked(sendMessage).mockResolvedValue(reply({ reply_text: 'I can’t advise.', refused: true, needs_pharmacist: true }) as never);
    await show(<Talk />);
    await type('how many should I take');
    await act(async () => fireEvent.press(await screen.findByText('Ask a pharmacist')));
    expect(screen.getByText(/Ask the pharmacist at your SkyDrop hub/)).toBeTruthy();
  });

  it('keeps the typed text and explains a rate limit', async () => {
    jest.mocked(sendMessage).mockRejectedValue(Object.assign(new Error('x'), { code: 'TOO_MANY_REQUESTS' }));
    await show(<Talk />);
    await type('add milk');
    expect(await screen.findByText('Too many messages. Wait a minute, then try again.')).toBeTruthy();
    expect(screen.getByDisplayValue('add milk')).toBeTruthy();
  });

  it('records while held and sends the audio on release', async () => {
    jest.mocked(sendMessage).mockResolvedValue(reply({}) as never);
    await show(<Talk />);
    await act(async () => fireEvent(screen.getByLabelText('Hold to talk'), 'pressIn'));
    expect(screen.getByText('Listening')).toBeTruthy();
    expect(screen.getByText('0:02')).toBeTruthy();
    await act(async () => fireEvent(screen.getByLabelText('Hold to talk'), 'pressOut'));
    expect(mockRecorder.stop).toHaveBeenCalled();
    expect(sendMessage).toHaveBeenCalledWith(expect.objectContaining({ audioUri: 'file:///m.m4a' }));
  });
});

describe('kite season choice', () => {
  const estimate = { kite_message: 'Bikes deliver all day.', kite_until: '19:30', drone_range_min: [10, 20], bike_range_min: [25, 35], eta_range_min: [25, 35] };

  it('offers the bike now and the drone after the window', async () => {
    await show(<KiteChoice estimate={estimate as never} />);
    expect(screen.getByText('Kite season: drones paused')).toBeTruthy();
    expect(screen.getByText('● Bike now')).toBeTruthy();
    expect(screen.getByText('◆ Drone after 19:30')).toBeTruthy();
    expect(screen.getByText('19:40–19:50')).toBeTruthy();
  });

  it('shows only the bike when there is no drone time', async () => {
    await show(<KiteChoice estimate={{ ...estimate, kite_until: null } as never} />);
    expect(screen.queryByText(/Drone after/)).toBeNull();
  });
});

describe('waiting for a charged drone', () => {
  const wait = {
    drone_name: 'SD-2', battery_pct: 40, needed_pct: 58, wait_min: 10, takeoff_at: '2026-12-20T10:00:00Z',
    arrive_from: '2026-12-20T10:05:00Z', arrive_to: '2026-12-20T10:13:00Z', bike_range_min: [20, 30],
  };

  it('explains the wait and lets the customer keep the drone', async () => {
    await show(<BatteryWaitView id="ord_ABC123456" wait={wait} onBack={() => {}} />);
    expect(screen.getByText('15:35–15:43')).toBeTruthy();
    expect(screen.getByText('SD-2 is charging')).toBeTruthy();
    expect(screen.getByText('40% charged')).toBeTruthy();
    expect(screen.getByText('Simulated data')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByText('Keep drone')));
    expect(screen.queryByText('Keep drone')).toBeNull();
  });
});
