import * as Notifications from 'expo-notifications';

import { clearRestAlert, setReminder, setRestAlert } from '@/notifications';

const mockTimer = { show: jest.fn(), hide: jest.fn() };

jest.mock('expo', () => ({
  requireOptionalNativeModule: () => ({
    show: (...args: unknown[]) => mockTimer.show(...args),
    hide: () => mockTimer.hide(),
  }),
}));

jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 4 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  dismissNotificationAsync: jest.fn(),
}));

const mocked = jest.mocked(Notifications);
const permission = (status: string, canAskAgain = true) =>
  ({ status, canAskAgain, granted: status === 'granted' }) as never;
const LATER = Date.now() + 60_000;

beforeEach(() => {
  jest.clearAllMocks();
  mocked.getPermissionsAsync.mockResolvedValue(permission('granted'));
});

test('a new reminder replaces the previous one', async () => {
  await setReminder(LATER, 'Level 4, day 1');
  expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledWith('reminder');
  expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith(
    expect.objectContaining({
      identifier: 'reminder',
      trigger: expect.objectContaining({ date: LATER, channelId: 'reminder' }),
    }),
  );
});

test('no reminder is set when turned off or already past', async () => {
  await setReminder(null, '');
  await setReminder(Date.now() - 1, '');
  expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(2);
  expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
});

test('a new install, which Android reports as denied, is asked', async () => {
  mocked.getPermissionsAsync.mockResolvedValue(permission('denied'));
  mocked.requestPermissionsAsync.mockResolvedValue(permission('granted'));
  await setReminder(LATER, '');
  expect(mocked.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
});

test('a final refusal is respected and not asked again', async () => {
  mocked.getPermissionsAsync.mockResolvedValue(permission('denied', false));
  await setReminder(LATER, '');
  expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
});

test('the rest alert is exact, and clearing right after setting it wins', async () => {
  setRestAlert(LATER, '');
  await clearRestAlert();
  expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith(
    expect.objectContaining({ trigger: expect.objectContaining({ delivery: 'alarmClock' }) }),
  );
  const scheduled = mocked.scheduleNotificationAsync.mock.invocationCallOrder[0];
  const cancelled = mocked.cancelScheduledNotificationAsync.mock.invocationCallOrder[0];
  expect(cancelled).toBeGreaterThan(scheduled);
});

test('the countdown shows during a rest and goes away when it is cleared', async () => {
  setRestAlert(LATER, 'Next: 22 push-ups');
  await clearRestAlert();
  expect(mockTimer.show).toHaveBeenCalledWith(LATER, 'Rest', 'Next: 22 push-ups');
  expect(mockTimer.hide.mock.invocationCallOrder[0]).toBeGreaterThan(
    mockTimer.show.mock.invocationCallOrder[0],
  );
});

test('a reminder does not start the countdown', async () => {
  await setReminder(LATER, '');
  expect(mockTimer.show).not.toHaveBeenCalled();
});

test('a failure does not block later calls', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation();
  mocked.scheduleNotificationAsync.mockRejectedValueOnce(new Error('no'));
  await setReminder(LATER, '');
  await setReminder(LATER, '');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(2);
});
