import { describe, expect, it } from "vitest";
import { parseTodoTitle, toTodoDraft } from "./parse-todo-title";

const now = new Date(2026, 11, 3, 8, 15);
const local = (month: number, day: number, hours = 0, minutes = 0, year = 2026) =>
  new Date(year, month - 1, day, hours, minutes);

describe("parseTodoTitle", () => {
  it("keeps a title without time info", () => {
    expect(parseTodoTitle("Write report", now)).toEqual({
      title: "Write report",
      deadlineAt: null,
    });
  });

  it("splits the title from its deadline", () => {
    expect(parseTodoTitle("Demo 22/12 14:00", now)).toEqual({ title: "Demo", deadlineAt: local(12, 22, 14) });
    expect(parseTodoTitle("Deploy now + 2d", now)).toEqual({ title: "Deploy", deadlineAt: local(12, 5, 8, 15) });
  });

  it("keeps the original title when only time info is given", () => {
    expect(parseTodoTitle("Tomorrow", now)).toEqual({ title: "Tomorrow", deadlineAt: null });
  });

  it("keeps an invalid date in the title", () => {
    expect(parseTodoTitle("Ticket 31/02 tomorrow", now)).toEqual({ title: "Ticket 31/02", deadlineAt: local(12, 4, 8, 15) });
  });
});

describe("toTodoDraft", () => {
  it("keeps the typed line next to the parsed title and deadline", () => {
    expect(toTodoDraft("  Demo   22/12 14:00 ", now)).toEqual({
      raw: "Demo 22/12 14:00",
      title: "Demo",
      deadlineAt: local(12, 22, 14),
    });
  });
});
