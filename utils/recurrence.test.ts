import { nextRecurrenceDate, nextReminderIso } from "./recurrence";
import { parseDateKey } from "./time";

describe("recurrence dates", () => {
  it("advances by one frequency only", () => {
    const next = nextRecurrenceDate(new Date(2026, 6, 20), 7);
    expect(next).toBe("2026-07-27");
    expect(nextRecurrenceDate(parseDateKey(next), 7)).toBe("2026-08-03");
    expect(nextRecurrenceDate(new Date(2026, 6, 20), 1)).toBe("2026-07-21");
  });

  it("returns undefined when no reminder exists", () => {
    expect(nextReminderIso("2026-07-27")).toBeUndefined();
  });

  it("moves local time to the next local calendar day", () => {
    const original = new Date(2026, 6, 20, 9, 30).toISOString();
    const result = nextReminderIso("2026-07-27", original);
    expect(result).toBeDefined();
    const date = new Date(result!);
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes()]).toEqual([2026, 6, 27, 9, 30]);
  });
});
