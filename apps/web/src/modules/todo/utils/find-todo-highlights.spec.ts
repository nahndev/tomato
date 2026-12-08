import { describe, expect, it } from "vitest";
import { findTodoHighlights } from "./find-todo-highlights";
import { makeTodo } from "./todo-fixture";

const now = new Date(2026, 11, 3, 11, 40);

describe("findTodoHighlights", () => {
  it("runs the earliest open todo and delays the other started ones", () => {
    const todos = [
      makeTodo("running", new Date(2026, 11, 3, 11, 21)),
      makeTodo("update", new Date(2026, 11, 3, 11, 31)),
      makeTodo("demo", new Date(2026, 11, 3, 11, 31)),
      makeTodo("upcoming", new Date(2026, 11, 3, 13, 0)),
      makeTodo("no-start", null),
    ];
    expect(findTodoHighlights(todos, now)).toEqual({
      currentIds: new Set(["running"]),
      delayedIds: new Set(["update", "demo"]),
    });
  });

  it("runs the soonest upcoming todo when none has started", () => {
    const todos = [makeTodo("later", new Date(2026, 11, 4, 9, 0)), makeTodo("next", new Date(2026, 11, 3, 13, 0))];
    expect(findTodoHighlights(todos, now)).toEqual({ currentIds: new Set(["next"]), delayedIds: new Set() });
  });

  it("runs every todo sharing the earliest start", () => {
    const startAt = new Date(2026, 11, 3, 11, 0);
    expect(findTodoHighlights([makeTodo("a", startAt), makeTodo("b", startAt)], now).currentIds).toEqual(
      new Set(["a", "b"]),
    );
  });

  it("ignores completed todos", () => {
    const todos = [
      makeTodo("done", new Date(2026, 11, 3, 9, 0), now.toISOString()),
      makeTodo("running", new Date(2026, 11, 3, 11, 0)),
    ];
    expect(findTodoHighlights(todos, now)).toEqual({ currentIds: new Set(["running"]), delayedIds: new Set() });
  });

  it("highlights nothing without a scheduled open todo", () => {
    expect(findTodoHighlights([makeTodo("no-start", null)], now)).toEqual({
      currentIds: new Set(),
      delayedIds: new Set(),
    });
  });
});
