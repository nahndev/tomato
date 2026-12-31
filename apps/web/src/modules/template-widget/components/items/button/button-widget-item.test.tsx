import { SessionValidationProvider, TemplateDataProvider } from "@/modules/template-data";
import { WidgetType } from "@/shared/constants/template.constants";
import type { Widget } from "@/shared/types/template.types";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ButtonWidgetItem } from "./button-widget-item";

vi.mock("@/modules/auth", () => ({ useSession: () => ({ user: { id: "user-0000aaaa" }, isLoading: false }) }));

vi.mock("@/modules/user", () => ({
  getUserFullName: ({ name }: { name: string }) => name,
  useAllUsers: () => ({ users: [{ id: "user-0000aaaa", name: "Ada" }], isLoading: false, hasError: false }),
}));

const send: Widget = { id: "send", type: WidgetType.BUTTON, label: "Send" };
const submit: Widget = { id: "submit", type: WidgetType.SUBMIT_BUTTON, label: "Submit" };
const name: Widget = { id: "name", type: WidgetType.TEXT, label: "Name", required: true };

function renderButton(values: Record<string, unknown>) {
  render(
    <TemplateDataProvider widgets={{ name, submit }} links={{}} widgetToSession={{ name: "s1", submit: "s1" }} values={values}>
      <SessionValidationProvider sessionId="s1">
        <ButtonWidgetItem widget={submit} />
      </SessionValidationProvider>
    </TemplateDataProvider>,
  );
}

describe("ButtonWidgetItem", () => {
  it("is disabled and lists the errors by condition in a tooltip while a condition is not met", async () => {
    renderButton({});

    expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
    await userEvent.hover(screen.getByRole("button", { name: "Submit" }).parentElement!);
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Required fields filled");
    expect(tooltip).toHaveTextContent("Name is required");
  });

  it("is enabled without a tooltip once the conditions are met", () => {
    renderButton({ name: "Ada" });

    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("adds who clicked and when to the earlier clicks", async () => {
    const earlier = { userId: "user-0000bbbb", clickedAt: 1 };
    const onChange = vi.fn();
    render(<ButtonWidgetItem widget={send} value={[earlier]} onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Send" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith([
      earlier,
      { userId: "user-0000aaaa", clickedAt: expect.any(Number) },
    ]);
  });

  it("lists the clicks, newest first, only with `isShowHistory`", () => {
    const value = [
      { userId: "user-0000bbbb", clickedAt: 1 },
      { userId: "user-0000aaaa", clickedAt: 2 },
    ];
    const { rerender } = render(<ButtonWidgetItem widget={send} value={value} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    rerender(<ButtonWidgetItem widget={{ ...send, isShowHistory: true }} value={value} />);
    const [newest, oldest] = screen.getAllByRole("listitem");
    expect(newest).toHaveTextContent("Ada");
    expect(newest).toHaveTextContent(new Date(2).toLocaleString());
    expect(oldest).toHaveTextContent("User 0000bbbb");
  });

  it.each([{ value: true }, { value: [{ userId: null, clickedAt: 1 }] }])(
    "is disabled once clicked only with `isOnce` ($value)",
    ({ value }) => {
      const { rerender } = render(<ButtonWidgetItem widget={send} value={value} />);
      expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();

      rerender(<ButtonWidgetItem widget={{ ...send, isOnce: true }} value={value} />);
      expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();

      rerender(<ButtonWidgetItem widget={{ ...send, isOnce: true }} />);
      expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
    },
  );
});
