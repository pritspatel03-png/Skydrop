// Notifications: ask once, register this phone, and open the right screen on a tap.
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { api } from './api';

let token: string | null = null;

/** Never throws: without notifications the app still works, it just cannot wake the phone. */
export async function registerPush() {
  if (Platform.OS === 'web') return;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
    });
    if (Platform.OS === 'android') {
      // The SOS channel is loud on its own; its sound cannot be changed once created.
      await Notifications.setNotificationChannelAsync('sos', {
        name: 'SOS', importance: Notifications.AndroidImportance.MAX, sound: 'alarm.wav', vibrationPattern: [0, 500, 500, 500],
      });
      await Notifications.setNotificationChannelAsync('default', { name: 'Updates', importance: Notifications.AndroidImportance.DEFAULT });
    }
    const current = await Notifications.getPermissionsAsync();
    if (!current.granted && !(await Notifications.requestPermissionsAsync()).granted) return;
    const projectId = (Constants.expoConfig?.extra?.eas as { projectId?: string } | undefined)?.projectId;
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    await api.post('/api/v1/me/push-token', { token, app: 'customer' });
  } catch {
    token = null; // no push credentials yet, or offline: try again at the next start
  }
}

/** Signing out: this phone stops getting the person's notifications. */
export async function unregisterPush() {
  if (!token) return;
  await api.request('/api/v1/me/push-token', { method: 'DELETE', body: { token } }).catch(() => {});
  token = null;
}
