import { describe, expect, it } from "vitest";
import { orderTodoUsers } from "./order-todo-users";

const user = (id: string, name: string, familyName: string | null = null) => ({ id, name, familyName });

describe("orderTodoUsers", () => {
  const users = [user("3", "Chloe"), user("1", "Anna", "Smith"), user("4", "Anna", "Brown"), user("2", "Bob")];

  it("puts the current user first, then sorts by name and family name", () => {
    expect(orderTodoUsers(users, "2").map(({ id }) => id)).toEqual(["2", "4", "1", "3"]);
  });

  it("sorts by name only when the current user is not in the list", () => {
    expect(orderTodoUsers(users, "other").map(({ id }) => id)).toEqual(["4", "1", "2", "3"]);
    expect(orderTodoUsers(users).map(({ id }) => id)).toEqual(["4", "1", "2", "3"]);
  });

  it("does not change the given list", () => {
    orderTodoUsers(users, "2");
    expect(users.map(({ id }) => id)).toEqual(["3", "1", "4", "2"]);
  });
});
