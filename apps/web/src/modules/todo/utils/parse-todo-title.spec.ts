import { describe, expect, it } from "vitest";
import { findTimeTokens, parseTodoTitle, toTodoDraft } from "./parse-todo-title";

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

  it.each([
    ["Send invoice 22/11", "Send invoice", local(11, 22, 8, 15)],
    ["Send invoice 22-11-2027", "Send invoice", local(11, 22, 8, 15, 2027)],
    ["Pay rent on 5/1/27", "Pay rent", local(1, 5, 8, 15, 2027)],
  ])("detects a date in %s and uses the current time", (input, title, deadlineAt) => {
    expect(parseTodoTitle(input, now)).toEqual({ title, deadlineAt });
  });

  it.each([
    ["Standup 12:20", "Standup", local(12, 3, 12, 20)],
    ["Call client at 3pm", "Call client", local(12, 3, 15)],
    ["Review at 9:05am", "Review", local(12, 3, 9, 5)],
  ])("detects a time in %s", (input, title, deadlineAt) => {
    expect(parseTodoTitle(input, now)).toEqual({ title, deadlineAt });
  });

  it.each([
    ["Buy milk tomorrow", "Buy milk", local(12, 4, 8, 15)],
    ["Check mail today", "Check mail", local(12, 3, 8, 15)],
    ["Sync team yesterday", "Sync team", local(12, 2, 8, 15)],
  ])("detects a relative word in %s and uses the current time", (input, title, deadlineAt) => {
    expect(parseTodoTitle(input, now)).toEqual({ title, deadlineAt });
  });

  it("uses the current time for the word now", () => {
    expect(parseTodoTitle("Fix bug now", now)).toEqual({ title: "Fix bug", deadlineAt: now });
  });

  it("combines a date or word with a time", () => {
    expect(parseTodoTitle("Demo 22/12 14:00", now)).toMatchObject({ title: "Demo", deadlineAt: local(12, 22, 14) });
    expect(parseTodoTitle("Tomorrow review PR 10:00", now)).toMatchObject({
      title: "review PR",
      deadlineAt: local(12, 4, 10),
    });
  });

  it("ignores invalid dates and times", () => {
    expect(parseTodoTitle("Ticket 31/02", now).deadlineAt).toBeNull();
    expect(parseTodoTitle("Ticket 25:00", now).deadlineAt).toBeNull();
  });

  it("does not match time words inside other words", () => {
    expect(parseTodoTitle("Read the nowhere man", now).deadlineAt).toBeNull();
    expect(parseTodoTitle("Snow report", now).deadlineAt).toBeNull();
  });

  it("keeps the original title when only time info is given", () => {
    expect(parseTodoTitle("Tomorrow", now)).toMatchObject({ title: "Tomorrow", deadlineAt: null });
  });
});

describe("findTimeTokens", () => {
  it("returns the ranges of the detected time info", () => {
    expect(findTimeTokens("Demo 22/12 at 14:00 tomorrow", now)).toEqual([
      { start: 5, end: 10 },
      { start: 11, end: 19 },
      { start: 20, end: 28 },
    ]);
  });

  it("ignores invalid dates", () => {
    expect(findTimeTokens("Ticket 31/02", now)).toEqual([]);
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
