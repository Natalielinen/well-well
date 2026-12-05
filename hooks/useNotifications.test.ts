import * as Notifications from "expo-notifications";
import type { TodoItem } from "../types/todo";
import { cancelNotification, rescheduleNextNotification, scheduleNotification } from "./useNotifications";

jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: "date" },
  getPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
}));

const permissions = Notifications.getPermissionsAsync as jest.Mock;
const schedule = Notifications.scheduleNotificationAsync as jest.Mock;
const cancel = Notifications.cancelScheduledNotificationAsync as jest.Mock;
const NOW = "2030-07-26T10:00:00.000Z";
const LATER = "2030-07-27T09:30:00.000Z";

const todo: TodoItem = {
  id: 1,
  title: "Task",
  description: "Details",
  lastUpdated: "",
  isRepeat: true,
  repeatFrequency: 7,
  nextDate: "2030-07-27",
  size: 1,
  reminderDate: LATER,
  notificationId: "old-id",
};

describe("notification scheduling", () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date(NOW));
    jest.clearAllMocks();
    permissions.mockResolvedValue({ status: "granted" });
    schedule.mockResolvedValue("new-id");
    cancel.mockResolvedValue(undefined);
  });

  afterEach(() => jest.useRealTimers());

  it("schedules a future reminder at its exact requested instant", async () => {
    const date = new Date(LATER);
    await expect(scheduleNotification("Task", "Details", date)).resolves.toEqual({ notificationId: "new-id" });
    expect(schedule).toHaveBeenCalledTimes(1);
    const request = schedule.mock.calls[0][0];
    expect(request.content.title).toBe("📋 Task");
    expect(request.trigger.type).toBe("date");
    expect(request.trigger.date.getTime()).toBe(date.getTime());
  });

  it.each(["2030-07-26T09:59:59.000Z", NOW])("skips a past or current reminder: %s", async (instant) => {
    await expect(scheduleNotification("Task", "Details", new Date(instant))).resolves.toEqual({ notificationId: undefined });
    expect(permissions).not.toHaveBeenCalled();
    expect(schedule).not.toHaveBeenCalled();
  });

  it("rechecks the date after waiting for permissions", async () => {
    let release!: (value: { status: string }) => void;
    permissions.mockReturnValue(new Promise((resolve) => { release = resolve; }));
    const pending = scheduleNotification("Task", "Details", new Date("2030-07-26T10:01:00.000Z"));
    jest.setSystemTime(new Date("2030-07-26T10:02:00.000Z"));
    release({ status: "granted" });
    await expect(pending).resolves.toEqual({ notificationId: undefined });
    expect(schedule).not.toHaveBeenCalled();
  });

  it("rejects invalid dates and denied permissions", async () => {
    await expect(scheduleNotification("Task", "Details", new Date(NaN))).rejects.toThrow("Invalid reminder date");
    permissions.mockResolvedValue({ status: "denied" });
    await expect(scheduleNotification("Task", "Details", new Date(LATER))).rejects.toThrow("Notification permission not granted");
    expect(schedule).not.toHaveBeenCalled();
  });

  it("propagates Expo scheduling failures", async () => {
    schedule.mockRejectedValue(new Error("native scheduling failed"));
    await expect(scheduleNotification("Task", "Details", new Date(LATER))).rejects.toThrow("native scheduling failed");
  });

  it("cancels the requested notification", async () => {
    await cancelNotification("old-id");
    expect(cancel).toHaveBeenCalledWith("old-id");
  });

  it("cancels the old id and reschedules without a second recurrence shift", async () => {
    await expect(rescheduleNextNotification(todo)).resolves.toEqual({ notificationId: "new-id" });
    expect(cancel).toHaveBeenCalledWith("old-id");
    expect(schedule.mock.calls[0][0].trigger.date.toISOString()).toBe(LATER);
    expect(cancel.mock.invocationCallOrder[0]).toBeLessThan(schedule.mock.invocationCallOrder[0]);
  });

  it("skips creation when the task has no next reminder", async () => {
    await expect(rescheduleNextNotification({ ...todo, reminderDate: undefined })).resolves.toEqual({ notificationId: undefined });
    expect(cancel).toHaveBeenCalledWith("old-id");
    expect(schedule).not.toHaveBeenCalled();
  });

  it("continues rescheduling if cancellation of a fired notification fails", async () => {
    cancel.mockRejectedValue(new Error("already fired"));
    await expect(rescheduleNextNotification(todo)).resolves.toEqual({ notificationId: "new-id" });
    expect(schedule).toHaveBeenCalledTimes(1);
  });
});
