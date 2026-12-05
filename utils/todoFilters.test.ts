import type { TodoItem } from "../types/todo";
import { filterDisplayedTodos, isExpired, isFuture, isToday, sortByDate } from "./todoFilters";
import { parseDateKey, toDateKey } from "./time";

const makeTodo = (id: number, nextDate: string): TodoItem => ({
  id,
  title: `Task ${id}`,
  description: "",
  lastUpdated: "",
  isRepeat: false,
  repeatFrequency: 0,
  nextDate,
  size: 1,
});

describe("local calendar dates and todo filters", () => {
  it("parses a date key as the same local calendar day", () => {
    const date = parseDateKey("2026-07-26");
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 6, 26]);
    expect([date.getHours(), date.getMinutes()]).toEqual([0, 0]);
    expect(toDateKey(date)).toBe("2026-07-26");
    expect(toDateKey(new Date(2026, 6, 26, 23, 59))).toBe("2026-07-26");
  });

  it("uses local day boundaries for expired, today, and future", () => {
    const onDay = makeTodo(1, "2026-07-26");
    expect(isExpired(onDay, new Date(2026, 6, 26, 23, 59))).toBe(false);
    expect(isExpired(onDay, new Date(2026, 6, 27, 0, 0))).toBe(true);
    expect(isToday(onDay, new Date(2026, 6, 26, 20))).toBe(true);
    expect(isToday(onDay, new Date(2026, 6, 27))).toBe(false);
    expect(isFuture(makeTodo(2, "2026-07-27"), new Date(2026, 6, 26, 23, 59))).toBe(true);
    expect(isFuture(onDay, new Date(2026, 6, 26))).toBe(false);
  });

  it("sorts a copy without changing the source order", () => {
    const source = [makeTodo(3, "2026-07-28"), makeTodo(1, "2026-07-26"), makeTodo(2, "2026-07-27")];
    expect(sortByDate(source).map((todo) => todo.id)).toEqual([1, 2, 3]);
    expect(source.map((todo) => todo.id)).toEqual([3, 1, 2]);
  });

  it("groups overdue and other tasks in show-all mode", () => {
    const source = [makeTodo(5, "2026-07-29"), makeTodo(2, "2026-07-24"), makeTodo(4, "2026-07-27"), makeTodo(1, "2026-07-23"), makeTodo(3, "2026-07-26")];
    const actual = filterDisplayedTodos(source, new Date(2026, 6, 27), true, new Date(2026, 6, 26, 12));
    expect(actual.map((todo) => todo.id)).toEqual([1, 2, 3, 4, 5]);
    expect(source.map((todo) => todo.id)).toEqual([5, 2, 4, 1, 3]);
  });

  it("shows overdue and selected-day tasks in focused mode", () => {
    const source = [makeTodo(4, "2026-07-29"), makeTodo(2, "2026-07-24"), makeTodo(3, "2026-07-26"), makeTodo(1, "2026-07-23")];
    const actual = filterDisplayedTodos(source, new Date(2026, 6, 26), false, new Date(2026, 6, 26, 12));
    expect(actual.map((todo) => todo.id)).toEqual([1, 2, 3]);
  });
});
