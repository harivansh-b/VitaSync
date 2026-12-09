import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { api } from './api';
import { isClock } from './dates';

export const remindersSupported = true;
const CHANNEL = 'medicines';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function askForReminders(): Promise<boolean> {
  // Android only shows the permission prompt once a channel exists.
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Medicine reminders', importance: Notifications.AndroidImportance.HIGH });
  return (await Notifications.requestPermissionsAsync()).granted;
}

let queue: Promise<void> = Promise.resolve();

/** Replaces every scheduled reminder with one daily notification per dose, for everyone on the account. Calls run one at a time. */
export function syncReminders(enabled: boolean): Promise<void> {
  queue = queue.then(async () => {
    const doses = enabled ? await api.listReminders() : []; // before cancelling, so a failed load keeps the old reminders
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const item of doses.filter((entry) => isClock(entry.time))) {
      await Notifications.scheduleNotificationAsync({
        content: { title: item.person ? `${item.name} for ${item.person}` : `Time for ${item.name}`, body: item.dosage || 'Open VitaSync to mark it taken.' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Number(item.time.slice(0, 2)), minute: Number(item.time.slice(3)), channelId: CHANNEL },
      });
    }
  }).catch((error) => console.warn('Could not schedule reminders', error));
  return queue;
}
