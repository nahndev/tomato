import { describe, expect, it } from "vitest";
import { isPending } from "./is-pending";
import { makeTodo } from "./todo-fixture";

const now = new Date(2026, 11, 3, 8, 15);

describe("isPending", () => {
  it("is true when past its deadline and not completed", () => {
    expect(isPending(makeTodo("todo", new Date(2026, 11, 3, 8, 0)), now)).toBe(true);
  });

  it("is false when completed, before its deadline or without deadline", () => {
    expect(isPending(makeTodo("todo", new Date(2026, 11, 3, 8, 0), now.toISOString()), now)).toBe(false);
    expect(isPending(makeTodo("todo", new Date(2026, 11, 3, 9, 0)), now)).toBe(false);
    expect(isPending(makeTodo("todo", null), now)).toBe(false);
  });
});
