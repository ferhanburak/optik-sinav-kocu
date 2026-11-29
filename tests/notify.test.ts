// OPT-MOB-020 hatırlatıcılar (expo-notifications taklit edilir, gerçek bildirim yok)
jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => "id"),
  setNotificationChannelAsync: jest.fn(async () => {}),
  AndroidImportance: { HIGH: 4 },
  SchedulableTriggerInputTypes: { WEEKLY: "weekly", DAILY: "daily" },
}));
import * as N from "expo-notifications";
import { syncReminders } from "../src/lib/notify";
import { S, defaultState, replaceState } from "../src/lib/store";

const m = N as any;
beforeEach(() => {
  jest.clearAllMocks();
  replaceState(defaultState());
  m.getPermissionsAsync.mockResolvedValue({ granted: true });
  m.requestPermissionsAsync.mockResolvedValue({ granted: true });
});
const triggers = () => m.scheduleNotificationAsync.mock.calls.map((c: any) => c[0].trigger);

describe("OPT-MOB-020 syncReminders", () => {
  test("her çalışma günü + kelime + defter için birer bildirim kurar", async () => {
    S.profile.days = [1, 3]; S.profile.time = "08:30"; S.profile.defterDay = 0; S.profile.defterTime = "18:57";
    expect(await syncReminders()).toBe(true);
    expect(m.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    const t = triggers();
    expect(t).toHaveLength(4);
    expect(t[0]).toMatchObject({ type: "weekly", weekday: 2, hour: 8, minute: 30 });
    expect(t[1]).toMatchObject({ weekday: 4 });
    expect(t[2]).toMatchObject({ type: "daily", hour: 21, minute: 30 });
    expect(t[3]).toMatchObject({ type: "weekly", weekday: 1, hour: 18, minute: 57 });
  });
  test("hatırlatıcı kapalıysa eskileri siler, yenisi kurmaz, true döner", async () => {
    S.profile.remind = false;
    expect(await syncReminders()).toBe(true);
    expect(m.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    expect(m.scheduleNotificationAsync).not.toHaveBeenCalled();
  });
  test("izin yok ve sorulmayacaksa false, hiçbir şeyi silmez", async () => {
    m.getPermissionsAsync.mockResolvedValue({ granted: false });
    expect(await syncReminders(false)).toBe(false);
    expect(m.cancelAllScheduledNotificationsAsync).not.toHaveBeenCalled();
    expect(m.requestPermissionsAsync).not.toHaveBeenCalled();
  });
  test("izin yoksa istenir; reddedilirse false ve bildirim kurulmaz", async () => {
    m.getPermissionsAsync.mockResolvedValue({ granted: false });
    m.requestPermissionsAsync.mockResolvedValue({ granted: false });
    expect(await syncReminders()).toBe(false);
    expect(m.requestPermissionsAsync).toHaveBeenCalled();
    expect(m.scheduleNotificationAsync).not.toHaveBeenCalled();
  });
  test("istemci hatasında fırlatmaz, false döner", async () => {
    m.scheduleNotificationAsync.mockRejectedValueOnce(new Error("boom"));
    await expect(syncReminders()).resolves.toBe(false);
  });
});
