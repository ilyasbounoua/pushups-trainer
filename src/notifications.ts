import { requireOptionalNativeModule } from 'expo';
import * as Notifications from 'expo-notifications';

type RestTimer = {
  show(endsAt: number, title: string, body: string): void;
  hide(): void;
};

const restTimer = requireOptionalNativeModule<RestTimer>('RestTimer');

const REMINDER = 'reminder';
const REST = 'rest';

Notifications.setNotificationHandler({
  handleNotification: async ({ request }) => {
    const show = request.identifier !== REST;
    return {
      shouldShowBanner: show,
      shouldShowList: show,
      shouldPlaySound: show,
      shouldSetBadge: false,
    };
  },
});

async function isAllowed(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted || !current.canAskAgain) return current.granted;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function schedule(id: string, channel: string, at: number, title: string, body: string) {
  await Notifications.setNotificationChannelAsync(id, {
    name: channel,
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 300, 150, 300],
  });
  if (!(await isAllowed())) return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: at,
      channelId: id,
      delivery: id === REST ? 'alarmClock' : 'bestEffort',
    },
  });
}

let queue: Promise<unknown> = Promise.resolve();

function run(task: () => Promise<unknown>) {
  queue = queue.then(task).catch((error) => console.warn('Notification failed', error));
  return queue;
}

export function setReminder(at: number | null, body: string) {
  return run(async () => {
    await Notifications.cancelScheduledNotificationAsync(REMINDER);
    if (at === null || at <= Date.now()) return;
    await schedule(REMINDER, 'Workout reminders', at, 'Time for your push-ups', body);
  });
}

export function setRestAlert(at: number, body: string) {
  return run(async () => {
    await schedule(REST, 'End of rest', at, 'Rest is over', body);
    restTimer?.show(at, 'Rest', body);
  });
}

export function clearRestAlert() {
  return run(async () => {
    restTimer?.hide();
    await Notifications.cancelScheduledNotificationAsync(REST);
    await Notifications.dismissNotificationAsync(REST);
  });
}
