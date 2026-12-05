import AsyncStorage from "@react-native-async-storage/async-storage";
import type { TodoItem } from "../types/todo";
import { addTodo, getTodo, loadTodos, patchTodo, removeTodo, saveTodos, updateTodo } from "./todoStorage";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

const makeTodo = (id: number, overrides: Partial<TodoItem> = {}): TodoItem => ({
  id,
  title: `Task ${id}`,
  description: "Original description",
  lastUpdated: "",
  isRepeat: false,
  repeatFrequency: 0,
  nextDate: "2030-07-26",
  size: 1,
  ...overrides,
});

describe("todoStorage with in-memory AsyncStorage", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("returns an empty list for empty storage and round-trips tasks", async () => {
    await expect(loadTodos()).resolves.toEqual([]);
    const tasks = [makeTodo(1, { reminderDate: "2030-07-26T09:30:00.000Z" })];
    await saveTodos(tasks);
    await expect(loadTodos()).resolves.toEqual(tasks);
  });

  it("propagates corrupt JSON and write errors", async () => {
    await AsyncStorage.setItem("TODOS", "{not valid json");
    await expect(loadTodos()).rejects.toThrow(SyntaxError);
    const failure = new Error("storage write failed");
    jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(failure);
    await expect(saveTodos([makeTodo(1)])).rejects.toBe(failure);
  });

  it("adds at the front, removes by id, and updates by id", async () => {
    const first = makeTodo(1);
    const second = makeTodo(2);
    await saveTodos([first]);
    await expect(addTodo(second)).resolves.toEqual([second, first]);
    const changed = makeTodo(1, { title: "Changed" });
    await expect(updateTodo(1, changed)).resolves.toEqual([second, changed]);
    await expect(removeTodo(2)).resolves.toEqual([changed]);
    await expect(loadTodos()).resolves.toEqual([changed]);
  });

  it("reads the current task by id", async () => {
    await saveTodos([makeTodo(1), makeTodo(2, { title: "Current" })]);
    await expect(getTodo(2)).resolves.toMatchObject({ id: 2, title: "Current" });
    await expect(getTodo(99)).resolves.toBeUndefined();
  });

  it("patches the latest stored record without erasing unrelated fields or id", async () => {
    await saveTodos([makeTodo(1, { title: "Updated elsewhere", description: "Keep me" }), makeTodo(2)]);
    const guard = jest.fn((current: TodoItem) => current.title === "Updated elsewhere");
    const updated = await patchTodo(1, { lastUpdated: "2030-07-26", id: 99 }, guard);
    expect(guard).toHaveBeenCalledWith(expect.objectContaining({ title: "Updated elsewhere" }));
    expect(updated).toMatchObject({ id: 1, title: "Updated elsewhere", description: "Keep me", lastUpdated: "2030-07-26" });
    await expect(loadTodos()).resolves.toEqual([updated, makeTodo(2)]);
  });

  it("does not write for a missing id or rejected guard", async () => {
    const existing = makeTodo(1, { title: "Current" });
    await saveTodos([existing]);
    const write = jest.spyOn(AsyncStorage, "setItem");
    write.mockClear();
    const guard = jest.fn((current: TodoItem) => current.title === "Stale prop");
    await expect(patchTodo(99, { title: "Wrong" })).resolves.toBeUndefined();
    await expect(patchTodo(1, { title: "Wrong" }, guard)).resolves.toBeUndefined();
    expect(guard).toHaveBeenCalledWith(existing);
    expect(write).not.toHaveBeenCalled();
    await expect(loadTodos()).resolves.toEqual([existing]);
  });
});
