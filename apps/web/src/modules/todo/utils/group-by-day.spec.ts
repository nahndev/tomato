import { describe, expect, it } from "vitest";
import { groupByCompletedDay } from "./group-by-day";
import { makeTodo } from "./todo-fixture";

describe("groupByCompletedDay", () => {
  it("groups consecutive todos completed on the same day", () => {
    const todos = [
      makeTodo("a", null, new Date(2026, 11, 2, 18, 0).toISOString()),
      makeTodo("b", null, new Date(2026, 11, 2, 9, 0).toISOString()),
      makeTodo("c", null, new Date(2026, 10, 28, 9, 0).toISOString()),
    ];
    expect(groupByCompletedDay(todos).map(({ day, todos: group }) => [day, group.map((todo) => todo.id)])).toEqual([
      [new Date(2026, 11, 2), ["a", "b"]],
      [new Date(2026, 10, 28), ["c"]],
    ]);
  });
});
