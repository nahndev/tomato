import { describe, expect, it } from "vitest";
import { summarizeTodos } from "./summarize-todos";
import { makeTodo } from "./todo-fixture";

const now = new Date(2026, 11, 3, 11, 40);

describe("summarizeTodos", () => {
  it("counts today's todos and focuses the earliest open one", () => {
    const todos = [
      makeTodo("late", new Date(2026, 11, 3, 11, 21)),
      makeTodo("later", new Date(2026, 11, 3, 16, 30)),
      makeTodo("thursday", new Date(2026, 11, 5, 9, 0)),
      makeTodo("no-deadline", null),
      makeTodo("done", null, new Date(2026, 11, 3, 10, 15).toISOString()),
      makeTodo("yesterday", null, new Date(2026, 11, 2, 18, 0).toISOString()),
    ];
    const summary = summarizeTodos(todos, now);
    expect(summary).toMatchObject({ total: 4, doneCount: 1, openCount: 3, overdueCount: 1 });
    expect(summary.focus?.id).toBe("late");
  });

  it("has no focus without open todos", () => {
    expect(summarizeTodos([], now)).toEqual({ total: 0, doneCount: 0, openCount: 0, overdueCount: 0, focus: null });
  });
});
