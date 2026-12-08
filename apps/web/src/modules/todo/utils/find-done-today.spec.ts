import { describe, expect, it } from "vitest";
import { findDoneToday } from "./find-done-today";
import { makeTodo } from "./todo-fixture";

const now = new Date(2026, 11, 3, 11, 40);

describe("findDoneToday", () => {
  it("keeps todos completed today, latest first", () => {
    const todos = [
      makeTodo("early", null, new Date(2026, 11, 3, 8, 0).toISOString()),
      makeTodo("open", null),
      makeTodo("yesterday", null, new Date(2026, 11, 2, 18, 0).toISOString()),
      makeTodo("late", null, new Date(2026, 11, 3, 10, 15).toISOString()),
    ];
    expect(findDoneToday(todos, now).map((todo) => todo.id)).toEqual(["late", "early"]);
  });
});
