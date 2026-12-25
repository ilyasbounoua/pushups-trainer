import { requireOptionalNativeModule } from 'expo';
import { PermissionsAndroid, Platform } from 'react-native';

type Notifier = {
  show(endsAt: number, title: string, body: string): void;
  hide(): void;
  createChannel(id: string, name: string): void;
  schedule(id: string, at: number, title: string, body: string): void;
  cancel(id: string): void;
  dismiss(id: string): void;
};

const notifier = requireOptionalNativeModule<Notifier>('Notifier');

const REMINDER = 'reminder';
const REST = 'rest';

async function isAllowed(): Promise<boolean> {
  if (Number(Platform.Version) < 33) return true;
  const result = await PermissionsAndroid.request('android.permission.POST_NOTIFICATIONS');
  return result === 'granted';
}

async function schedule(id: string, channel: string, at: number, title: string, body: string) {
  notifier?.createChannel(id, channel);
  if (await isAllowed()) notifier?.schedule(id, at, title, body);
}

let queue: Promise<unknown> = Promise.resolve();

function run(task: () => Promise<unknown>) {
  queue = queue.then(task).catch((error) => console.warn('Notification failed', error));
  return queue;
}

export function setReminder(at: number | null, body: string) {
  return run(async () => {
    notifier?.cancel(REMINDER);
    if (at === null || at <= Date.now()) return;
    await schedule(REMINDER, 'Workout reminders', at, 'Time for your push-ups', body);
  });
}

export function setRestAlert(at: number, body: string) {
  return run(async () => {
    await schedule(REST, 'End of rest', at, 'Rest is over', body);
    notifier?.show(at, 'Rest', body);
  });
}

export function clearRestAlert() {
  return run(async () => {
    notifier?.hide();
    notifier?.cancel(REST);
    notifier?.dismiss(REST);
  });
}
