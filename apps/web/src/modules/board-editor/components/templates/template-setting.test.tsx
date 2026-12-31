import type { Board } from "@/modules/board";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TemplateSetting } from "./template-setting";

const TEMPLATES = ["Lead", "Order", "Invoice"].map((name) => ({ id: name, name, categoryId: "category", versions: [] }));

vi.mock("@/modules/template", () => ({
  useTemplates: () => ({ templates: TEMPLATES, isLoading: false, hasError: false }),
  useTemplateCategories: () => ({ categories: [] }),
  TemplateCategoryBadge: () => null,
  TemplateVersionBadge: () => null,
}));

const link = (index: number) => ({ templateId: TEMPLATES[index].id, template: TEMPLATES[index] });
// Lead has a table column, Order has no setting.
const BOARD = {
  templates: [link(0), link(1)],
  tableSetting: [{ id: "c1", items: { Lead: { widgetId: "w1" } } }],
  agendaSetting: {},
} as unknown as Board;

describe("TemplateSetting", () => {
  const onSave = vi.fn(async () => BOARD);

  beforeEach(() => {
    onSave.mockClear();
    render(<TemplateSetting board={BOARD} onSave={onSave} />);
  });

  it("saves linked and unlinked templates without a button", async () => {
    await userEvent.click(screen.getByLabelText("Invoice"));
    await userEvent.click(screen.getByLabelText("Order"));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("You can link it again later.");
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(onSave).toHaveBeenLastCalledWith({ templateIds: ["Lead", "Invoice"] }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });

  it("warns when the template has settings, and Cancel keeps it", async () => {
    await userEvent.click(screen.getByLabelText("Lead"));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("settings are removed too");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByLabelText("Lead")).toBeChecked();

    await userEvent.click(screen.getByLabelText("Lead"));
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByLabelText("Lead")).not.toBeChecked();
    await waitFor(() => expect(onSave).toHaveBeenCalledExactlyOnceWith({ templateIds: ["Order"] }));
  });
});
