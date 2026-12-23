jest.mock('expo-location', () => ({ Accuracy: { High: 4 }, requestForegroundPermissionsAsync: jest.fn(), getCurrentPositionAsync: jest.fn() }));

/* eslint-disable @typescript-eslint/no-require-imports */
const Location = require('expo-location');
const { currentPosition } = require('../lib/position');

describe('S9-FE-03 position', () => {
  it('gives the position with its accuracy, and nothing when refused or broken', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 23.03, longitude: 72.55, accuracy: 11.6 } });
    expect(await currentPosition()).toEqual({ lat: 23.03, lng: 72.55, accuracy_m: 12 });
    Location.getCurrentPositionAsync.mockRejectedValue(new Error('no signal'));
    expect(await currentPosition()).toBeNull();
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ granted: false });
    expect(await currentPosition()).toBeNull();
  });
});
