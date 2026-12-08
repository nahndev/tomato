import { describe, expect, it } from "vitest";
import { isPending } from "./is-pending";
import { makeTodo } from "./todo-fixture";

const now = new Date(2026, 11, 3, 8, 15);

describe("isPending", () => {
  it("is true when its deadline is later today and not completed", () => {
    expect(isPending(makeTodo("todo", new Date(2026, 11, 3, 9, 0)), now)).toBe(true);
    expect(isPending(makeTodo("todo", new Date(2026, 11, 3, 23, 59)), now)).toBe(true);
  });

  it("is false when completed, overdue, due another day or without deadline", () => {
    expect(isPending(makeTodo("todo", new Date(2026, 11, 3, 9, 0), now.toISOString()), now)).toBe(false);
    expect(isPending(makeTodo("todo", new Date(2026, 11, 3, 8, 0)), now)).toBe(false);
    expect(isPending(makeTodo("todo", new Date(2026, 11, 4, 0, 0)), now)).toBe(false);
    expect(isPending(makeTodo("todo", null), now)).toBe(false);
  });
});
