import { formatTime, parseTime } from "./time";

describe("time", () => {
  test.each([
    ["09:30", 9, 30],
    ["00:00", 0, 0],
    ["23:59", 23, 59],
  ])("parseTime(%s) reads local time", (input, hours, minutes) => {
    const result = parseTime(input as string);
    expect(result?.getHours()).toBe(hours);
    expect(result?.getMinutes()).toBe(minutes);
  });

  test.each(["25:00", "12:60", "abc", "9:30", ""])(
    "parseTime rejects %s",
    (input) => expect(parseTime(input)).toBeNull(),
  );

  it("formats hours and minutes with leading zeroes", () => {
    const morning = new Date(2026, 6, 20, 9, 5);
    const evening = new Date(2026, 6, 20, 23, 59);
    expect(formatTime(morning)).toBe("09:05");
    expect(formatTime(evening)).toBe("23:59");
  });
});
