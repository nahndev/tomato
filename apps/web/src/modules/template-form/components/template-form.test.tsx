import {
  LinkDeleteAction,
  LinkTargetType,
  SessionConditionType,
  SessionNestedType,
  WidgetType,
} from "@/shared/constants/template.constants";
import type { TemplateSnapshot } from "@/shared/types/template.types";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TemplateForm } from "./template-form";

const dependencies = vi.hoisted(() => ({ targets: {} as Record<string, string> }));

/** The source "s1" with one dependency per idempotency key in `dependencies.targets`. */
vi.mock("@/modules/submission-dependency", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/submission-dependency")>()),
  useDependencySourceId: () => "s1",
  useDependenciesByRefer: (refer?: string) =>
    Object.entries(dependencies.targets)
      .filter(([key]) => refer && key.startsWith(`${refer}:`))
      .map(([idempotencyKey, targetId]) => ({ sourceId: "s1", refer, idempotencyKey, targetId })),
}));

vi.mock("@/modules/user", () => ({
  getUserFullName: ({ name }: { name: string }) => name,
  useAllUsers: () => ({
    users: [
      { id: "user-0000aaaa", name: "Ada", email: "ada@example.com" },
      { id: "user-0000bbbb", name: "Bob", email: "bob@example.com" },
    ],
    isLoading: false,
    hasError: false,
  }),
}));

const SNAPSHOT: TemplateSnapshot = {
  name: "Intake",
  widgets: {
    name: { id: "name", type: WidgetType.TEXT, label: "Full name" },
    notes: { id: "notes", type: WidgetType.TEXT, label: "Notes" },
  },
  layouts: {
    name: { column: 0, span: 4, idx: "a0" },
    notes: { column: 0, span: 4, idx: "a0" },
  },
  widgetToSession: { name: "s1", notes: "s2" },
  sessions: {
    s1: { id: "s1", name: "Basics" },
    s2: { id: "s2", name: "Details", condition: { type: SessionConditionType.WIDGET_HAS_VALUE, widgetId: "name" } },
  },
  links: {},
  behaviors: {},
};

const CANVAS_SNAPSHOT: TemplateSnapshot = {
  name: "Intake",
  widgets: {
    canvas: {
      id: "canvas",
      type: WidgetType.CANVAS,
      label: "Address",
      session: { id: "content", name: "Canvas content", nested: { type: SessionNestedType.WIDGET, uuid: "canvas" } },
    },
    street: { id: "street", type: WidgetType.TEXT, label: "Street" },
  },
  layouts: {
    canvas: { column: 0, span: 4, idx: "a0", isFullWidth: true },
    street: { column: 0, span: 4, idx: "a0" },
  },
  widgetToSession: { canvas: "s1", street: "content" },
  sessions: { s1: { id: "s1", name: "Basics" } },
  links: {},
  behaviors: {},
};

const MIXED_VIEW_SNAPSHOT: TemplateSnapshot = {
  name: "Intake",
  widgets: {
    household: {
      id: "household",
      type: WidgetType.MIXED_VIEW,
      label: "Household",
      tabs: [
        { id: "owner", name: "Owner", nested: { type: SessionNestedType.WIDGET, uuid: "household" } },
        { id: "tenant", name: "Tenant", nested: { type: SessionNestedType.WIDGET, uuid: "household" } },
      ],
    },
    ownerName: { id: "ownerName", type: WidgetType.TEXT, label: "Owner name" },
    tenantName: { id: "tenantName", type: WidgetType.TEXT, label: "Tenant name" },
  },
  layouts: {
    household: { column: 0, span: 4, idx: "a0", isFullWidth: true },
    ownerName: { column: 0, span: 4, idx: "a0" },
    tenantName: { column: 0, span: 4, idx: "a0" },
  },
  widgetToSession: { household: "s1", ownerName: "owner", tenantName: "tenant" },
  sessions: { s1: { id: "s1", name: "Basics" } },
  links: {},
  behaviors: {},
};

const REPEAT_VIEW_SNAPSHOT: TemplateSnapshot = {
  name: "Intake",
  widgets: {
    room: {
      id: "room",
      type: WidgetType.SELECT,
      label: "Room",
      options: [
        { key: "kitchen", value: "Kitchen", index: "a1" },
        { key: "bedroom", value: "Bedroom", index: "a0" },
      ],
    },
    rooms: {
      id: "rooms",
      type: WidgetType.REPEAT_VIEW,
      label: "Rooms",
      session: { id: "content", name: "Rooms", nested: { type: SessionNestedType.WIDGET, uuid: "rooms" } },
    },
    area: { id: "area", type: WidgetType.TEXT, label: "Area" },
  },
  layouts: {
    room: { column: 0, span: 4, idx: "a0" },
    rooms: { column: 0, span: 4, idx: "a1", isFullWidth: true },
    area: { column: 0, span: 4, idx: "a0" },
  },
  widgetToSession: { room: "s1", rooms: "s1", area: "content" },
  sessions: { s1: { id: "s1", name: "Basics" } },
  links: {
    rooms: { [LinkTargetType.WIDGET]: { uuid: "room", onDelete: LinkDeleteAction.CASCADE } },
  },
  behaviors: {},
};

const REFER_SNAPSHOT: TemplateSnapshot = {
  name: "Request",
  widgets: {
    people: { id: "people", type: WidgetType.USERS, label: "Approvers" },
    refer: { id: "refer", type: WidgetType.REFER_SUBMISSION, label: "Approvals" },
  },
  layouts: {
    people: { column: 0, span: 4, idx: "a0" },
    refer: { column: 0, span: 4, idx: "a1", isFullWidth: true },
  },
  widgetToSession: { people: "s1", refer: "s1" },
  sessions: { s1: { id: "s1", name: "Basics" } },
  links: {
    refer: {
      [LinkTargetType.WIDGET]: { uuid: "people", onDelete: LinkDeleteAction.CASCADE },
      [LinkTargetType.TEMPLATE]: { uuid: "approval", onDelete: LinkDeleteAction.NONE },
    },
  },
  behaviors: {},
};

/** Reports a width on observe, so the canvas can size its grid. */
class MeasuringResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}
  observe() {
    this.callback([{ contentRect: { width: 760, height: 40 } } as ResizeObserverEntry], this as never);
  }
  unobserve() {}
  disconnect() {}
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("TemplateForm", () => {
  it("shows a session only while its condition holds", () => {
    const { rerender } = render(<TemplateForm snapshot={SNAPSHOT} values={{}} onChange={vi.fn()} />);

    expect(screen.getByText("Basics")).toBeInTheDocument();
    expect(screen.queryByText("Details")).not.toBeInTheDocument();

    rerender(<TemplateForm snapshot={SNAPSHOT} values={{ name: "Ada" }} onChange={vi.fn()} />);

    expect(screen.getByText("Details")).toBeInTheDocument();
  });

  it("renders the value of a widget and reports changes by widget id", async () => {
    const onChange = vi.fn();
    render(<TemplateForm snapshot={SNAPSHOT} values={{ name: "Ad" }} onChange={onChange} />);

    const input = screen.getByLabelText("Full name");
    expect(input).toHaveValue("Ad");

    await userEvent.type(input, "a");

    expect(onChange).toHaveBeenCalledWith("name", "Ada", ["name"]);
  });

  it("renders a canvas's widgets inside the canvas, not as a section", async () => {
    vi.stubGlobal("ResizeObserver", MeasuringResizeObserver);
    const onChange = vi.fn();
    render(<TemplateForm snapshot={CANVAS_SNAPSHOT} values={{}} onChange={onChange} />);

    expect(screen.getByText("Address")).toBeInTheDocument();
    expect(screen.queryByText("Canvas content")).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Street"), "M");

    expect(onChange).toHaveBeenCalledWith("street", "M", ["street"]);
  });

  it("renders every tab of a mixed view, each widget's value under its tab's scope", async () => {
    vi.stubGlobal("ResizeObserver", MeasuringResizeObserver);
    const onChange = vi.fn();
    render(
      <TemplateForm
        snapshot={MIXED_VIEW_SNAPSHOT}
        values={{ "household.tenant.tenantName": "Bob" }}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("tab", { name: "Owner" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Tenant" })).toBeInTheDocument();
    expect(screen.getByLabelText("Tenant name")).toHaveValue("Bob");

    await userEvent.type(screen.getByLabelText("Owner name"), "A");

    expect(onChange).toHaveBeenCalledWith("household.owner.ownerName", "A", ["household", "owner", "ownerName"]);
  });

  it("renders one tab per linked widget option, each with the repeat view's widgets under the option's scope", async () => {
    vi.stubGlobal("ResizeObserver", MeasuringResizeObserver);
    const onChange = vi.fn();
    render(<TemplateForm snapshot={REPEAT_VIEW_SNAPSHOT} values={{ "rooms.kitchen.area": "12" }} onChange={onChange} />);

    const tabs = screen.getAllByRole("tab").map((tab) => tab.textContent);
    expect(tabs).toEqual(["Bedroom", "Kitchen"]);

    const [bedroomArea, kitchenArea] = screen.getAllByDisplayValue((_, element) => element?.id === "area");
    expect(bedroomArea).toHaveValue("");
    expect(kitchenArea).toHaveValue("12");

    await userEvent.type(bedroomArea, "9");

    expect(onChange).toHaveBeenCalledWith("rooms.bedroom.area", "9", ["rooms", "bedroom", "area"]);
  });

  it("shows what an apply would do for each user and records it", async () => {
    vi.stubGlobal("ResizeObserver", MeasuringResizeObserver);
    const onChange = vi.fn();
    dependencies.targets = { "s1:refer:user-0000aaaa": "kept", "s1:refer:user-0000cccc": "removed" };
    render(
      <TemplateForm
        snapshot={REFER_SNAPSHOT}
        values={{ people: ["user-0000aaaa", "user-0000bbbb"] }}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("link", { name: "Submission created" })).toHaveAttribute("href", "/submissions/kept");
    expect(screen.getByText("Will create submission")).toBeInTheDocument();
    expect(screen.getByText("User 0000cccc")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Will delete submission" })).toHaveAttribute(
      "href",
      "/submissions/removed",
    );

    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onChange).toHaveBeenCalledWith("refer", expect.any(String), ["refer"]);
  });

  it("disables apply when every user already has a submission", () => {
    vi.stubGlobal("ResizeObserver", MeasuringResizeObserver);
    dependencies.targets = { "s1:refer:user-0000aaaa": "kept" };
    render(
      <TemplateForm
        snapshot={REFER_SNAPSHOT}
        values={{ people: ["user-0000aaaa"], refer: "2020-01-01T00:00:00.000Z" }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled();
  });

  it("shows a pending change as running after a click on apply, until it times out", () => {
    vi.useFakeTimers();
    vi.stubGlobal("ResizeObserver", MeasuringResizeObserver);
    dependencies.targets = { "s1:refer:user-0000aaaa": "removed" };
    render(<TemplateForm snapshot={REFER_SNAPSHOT} values={{ people: [] }} onChange={vi.fn()} />);
    const applyButton = screen.getByRole("button", { name: "Apply" });

    fireEvent.click(applyButton);
    expect(screen.getByText("Deleting submission…")).toBeInTheDocument();
    expect(applyButton).toBeDisabled();

    act(() => vi.advanceTimersByTime(30_000));
    expect(screen.getByText("Will delete submission")).toBeInTheDocument();
    expect(applyButton).toBeEnabled();
  });

  it("does not show a pending change as running because of an earlier apply", () => {
    vi.stubGlobal("ResizeObserver", MeasuringResizeObserver);
    dependencies.targets = {};
    render(
      <TemplateForm
        snapshot={REFER_SNAPSHOT}
        values={{ people: ["user-0000bbbb"], refer: new Date().toISOString() }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText("Will create submission")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply" })).toBeEnabled();
  });
});
