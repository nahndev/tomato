import { describe, expect, it } from "vitest";
import { groupBySection } from "./group-by-section";
import { makeTodo } from "./todo-fixture";

const now = new Date(2026, 11, 3, 11, 40);

describe("groupBySection", () => {
  it("splits open todos into overdue, today and upcoming", () => {
    const todos = [
      makeTodo("late", new Date(2026, 11, 3, 11, 21)),
      makeTodo("later", new Date(2026, 11, 3, 16, 30)),
      makeTodo("thursday", new Date(2026, 11, 5, 9, 0)),
      makeTodo("no-deadline", null),
      makeTodo("done", null, new Date(2026, 11, 3, 10, 15).toISOString()),
    ];
    expect(groupBySection(todos, now).map(({ section, todos }) => [section, todos.map((todo) => todo.id)])).toEqual([
      ["overdue", ["late"]],
      ["today", ["later", "no-deadline"]],
      ["upcoming", ["thursday"]],
    ]);
  });

  it("leaves out completed todos and empty sections", () => {
    const todos = [makeTodo("done", null, new Date(2026, 11, 3, 10, 15).toISOString())];
    expect(groupBySection(todos, now)).toEqual([]);
  });
});
