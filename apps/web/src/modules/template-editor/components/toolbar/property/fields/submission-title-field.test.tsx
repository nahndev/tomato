import { WidgetType } from "@/shared/constants/template.constants";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import type { TemplateSnapshot } from "@/shared/types/template.types";
import { SubmissionTitleField } from "./submission-title-field";

const state = vi.hoisted(() => ({ snapshot: {} as unknown }));
vi.mock("../../../provider/template-snapshot-provider", () => ({
  useTemplateSnapshot: <T,>(selector: (snapshot: TemplateSnapshot) => T) => selector(state.snapshot as TemplateSnapshot),
}));

function renderInside(containerType: WidgetType) {
  state.snapshot = {
    widgets: {
      box: { id: "box", type: containerType, label: "Box", session: { id: "content", name: "Content" } },
      name: { id: "name", type: WidgetType.TEXT, label: "Name" },
    },
    widgetToSession: { box: "top", name: "content" },
  };
  render(<SubmissionTitleField widgetId="name" widgetType={WidgetType.TEXT} value={undefined} onChange={onChange} />);
  return screen.getByRole("checkbox", { name: "Use as submission title" });
}

const onChange = vi.fn();
beforeEach(() => onChange.mockClear());

it("can be checked inside a canvas", async () => {
  await userEvent.click(renderInside(WidgetType.CANVAS));
  expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
});

it("is disabled inside a repeat view, whose values the api does not read", () => {
  expect(renderInside(WidgetType.REPEAT_VIEW)).toBeDisabled();
});
