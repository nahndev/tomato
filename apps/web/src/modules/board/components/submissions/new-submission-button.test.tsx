import { WidgetType } from "@/shared/constants/template.constants";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BoardTemplate } from "../../board.types";
import { NewSubmissionButton } from "./new-submission-button";

/** jsdom measures every element as 0×0, so the virtualized template list would render no option. */
const LIST_WIDTH = 320;
const LIST_HEIGHT = 240;

function getMockTemplate(templateId: string, name: string, widgets = {}): BoardTemplate {
  return { templateId, template: { name, versions: [{ version: "1.0.0", snapshot: { widgets } }] } } as unknown as BoardTemplate;
}

const TEMPLATES = [getMockTemplate("t1", "Intake"), getMockTemplate("t2", "Leave request")];

describe("NewSubmissionButton", () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(LIST_WIDTH);
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(LIST_HEIGHT);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates the submission with its trimmed name, only once it has one", async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(<NewSubmissionButton templates={TEMPLATES} onCreate={onCreate} />);
    await userEvent.click(screen.getByRole("button", { name: "New submission" }));

    const name = screen.getByRole("textbox", { name: "Submission name" });
    await userEvent.type(name, "  ");
    expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();

    await userEvent.type(name, "Intake of Ada {Enter}");

    expect(onCreate).toHaveBeenCalledExactlyOnceWith({ templateId: "t1", title: "Intake of Ada" });
  });

  it("does not need a name when a widget of the template gives it", async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    const widgets = { name: { id: "name", type: WidgetType.TEXT, label: "Name", isSubmissionTitle: true } };
    render(<NewSubmissionButton templates={[getMockTemplate("t3", "Order", widgets)]} onCreate={onCreate} />);
    await userEvent.click(screen.getByRole("button", { name: "New submission" }));

    await userEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(onCreate).toHaveBeenCalledExactlyOnceWith({ templateId: "t3", title: "" });
  });

  it("filters the templates by name without submitting", async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(<NewSubmissionButton templates={TEMPLATES} onCreate={onCreate} />);
    await userEvent.click(screen.getByRole("button", { name: "New submission" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Submission name" }), "Holiday");

    await userEvent.click(screen.getByLabelText("Template"));
    await userEvent.type(screen.getByPlaceholderText("Search templates"), "leave");
    expect(screen.queryByRole("option", { name: "Intake v1.0.0" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("option", { name: "Leave request v1.0.0" }));
    expect(onCreate).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith({ templateId: "t2", title: "Holiday" });
  });
});
