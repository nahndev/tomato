import { describe, expect, it } from "vitest";
import { groupByOwner } from "./group-by-owner";
import { makeTodo } from "./todo-fixture";

describe("groupByOwner", () => {
  it("groups todos by owner and keeps their order", () => {
    const groups = groupByOwner([
      makeTodo("a", null, null, "anna"),
      makeTodo("b", null, null, "bob"),
      makeTodo("c", null, null, "anna"),
    ]);
    expect([...groups.keys()]).toEqual(["anna", "bob"]);
    expect(groups.get("anna")?.map(({ id }) => id)).toEqual(["a", "c"]);
  });

  it("returns no group without todos", () => {
    expect(groupByOwner([]).size).toBe(0);
  });
});
