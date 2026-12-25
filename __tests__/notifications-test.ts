import { PermissionsAndroid, Platform } from 'react-native';

import { clearRestAlert, setReminder, setRestAlert } from '@/notifications';

const mockNotifier = {
  show: jest.fn(),
  hide: jest.fn(),
  createChannel: jest.fn(),
  schedule: jest.fn(),
  cancel: jest.fn(),
  dismiss: jest.fn(),
};

jest.mock('expo', () => ({
  requireOptionalNativeModule: () =>
    new Proxy({}, { get: (_, name) => mockNotifier[name as keyof typeof mockNotifier] }),
}));

const request = jest.spyOn(PermissionsAndroid, 'request');
const version = jest.spyOn(Platform, 'Version', 'get');
const LATER = Date.now() + 60_000;

beforeEach(() => {
  jest.clearAllMocks();
  version.mockReturnValue(33);
  request.mockResolvedValue('granted');
});

test('a new reminder replaces the previous one', async () => {
  await setReminder(LATER, 'Level 4, day 1');
  expect(mockNotifier.cancel).toHaveBeenCalledWith('reminder');
  expect(mockNotifier.schedule).toHaveBeenCalledWith(
    'reminder',
    LATER,
    'Time for your push-ups',
    'Level 4, day 1',
  );
});

test('no reminder is set when turned off or already past', async () => {
  await setReminder(null, '');
  await setReminder(Date.now() - 1, '');
  expect(mockNotifier.cancel).toHaveBeenCalledTimes(2);
  expect(mockNotifier.schedule).not.toHaveBeenCalled();
});

test('nothing is scheduled when notifications are refused', async () => {
  request.mockResolvedValue('never_ask_again');
  await setReminder(LATER, '');
  expect(mockNotifier.schedule).not.toHaveBeenCalled();
});

test('no permission is asked before Android 13', async () => {
  version.mockReturnValue(32);
  await setReminder(LATER, '');
  expect(request).not.toHaveBeenCalled();
  expect(mockNotifier.schedule).toHaveBeenCalledTimes(1);
});

test('clearing right after setting a rest alert wins', async () => {
  setRestAlert(LATER, '');
  await clearRestAlert();
  expect(mockNotifier.cancel).toHaveBeenCalledWith('rest');
  expect(mockNotifier.dismiss).toHaveBeenCalledWith('rest');
  expect(mockNotifier.cancel.mock.invocationCallOrder[0]).toBeGreaterThan(
    mockNotifier.schedule.mock.invocationCallOrder[0],
  );
});

test('the countdown shows during a rest and goes away when it is cleared', async () => {
  setRestAlert(LATER, 'Next: 22 push-ups');
  await clearRestAlert();
  expect(mockNotifier.show).toHaveBeenCalledWith(LATER, 'Rest', 'Next: 22 push-ups');
  expect(mockNotifier.hide.mock.invocationCallOrder[0]).toBeGreaterThan(
    mockNotifier.show.mock.invocationCallOrder[0],
  );
});

test('a reminder does not start the countdown', async () => {
  await setReminder(LATER, '');
  expect(mockNotifier.show).not.toHaveBeenCalled();
});

test('a failure does not block later calls', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation();
  mockNotifier.schedule.mockImplementationOnce(() => {
    throw new Error('no');
  });
  await setReminder(LATER, '');
  await setReminder(LATER, '');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(mockNotifier.schedule).toHaveBeenCalledTimes(2);
});
