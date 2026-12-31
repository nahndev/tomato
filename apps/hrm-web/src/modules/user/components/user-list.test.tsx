import { ErrorCode } from "@/shared/constants/error-code.constants";
import { apiClient } from "@/shared/lib/api-client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "../user.types";
import { UserList } from "./user-list";

const ADA: User = {
  id: "ada",
  departmentId: "sales",
  eid: "E1",
  name: "Ada",
  familyName: "Lovelace",
  email: "ada@tomato.dev",
  tel: null,
};

const createError = (code: ErrorCode) =>
  new AxiosError("", undefined, undefined, undefined, { data: { error: { code } } } as AxiosResponse);

function mockApi(deletedAt: string | null = null) {
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({
    data:
      url === "/departments/sales"
        ? { id: "sales", name: "Sales", deletedAt }
        : { items: [ADA], total: 1, page: 1, pageSize: 20 },
  }));
}

function renderList() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <UserList departmentId="sales" />
    </QueryClientProvider>,
  );
}

describe("UserList", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockApi();
  });

  it("creates a user in the department once the form is valid", async () => {
    const user = userEvent.setup();
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({ data: ADA });
    renderList();

    await user.click(await screen.findByRole("button", { name: "New user" }));
    await user.type(screen.getByLabelText("Name"), "Alan");
    await user.click(screen.getByRole("button", { name: "Create" }));
    expect(await screen.findByText("Enter a valid email.")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Email"), "alan@tomato.dev");
    await user.click(screen.getByRole("button", { name: "Create" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(post).toHaveBeenCalledWith("/departments/sales/users", {
      name: "Alan",
      familyName: null,
      email: "alan@tomato.dev",
      eid: null,
      tel: null,
    });
  });

  it("edits a user from the row and explains a conflict", async () => {
    const user = userEvent.setup();
    const patch = vi.spyOn(apiClient, "patch").mockRejectedValue(createError(ErrorCode.CONFLICT));
    renderList();

    await user.click(await screen.findByRole("button", { name: "Edit Ada Lovelace" }));
    await user.clear(screen.getByLabelText("EID"));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("This email or EID is already in use.");
    expect(patch).toHaveBeenCalledWith("/departments/sales/users/ada", expect.objectContaining({ eid: null }));
  });

  it("deletes after a confirmation", async () => {
    const user = userEvent.setup();
    const remove = vi.spyOn(apiClient, "delete").mockResolvedValue({});
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete Ada Lovelace" }));
    expect(remove).not.toHaveBeenCalled();
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() => expect(remove).toHaveBeenCalledWith("/departments/sales/users/ada"));
  });

  it("adds no user to a deleted department", async () => {
    mockApi("2026-12-31T00:00:00.000Z");
    renderList();

    expect(await screen.findByText("Deleted")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "New user" })).not.toBeInTheDocument();
  });

  it("explains a department that is not synced", async () => {
    vi.spyOn(apiClient, "get").mockRejectedValue(createError(ErrorCode.NOT_FOUND));
    renderList();

    expect(await screen.findByText(/not in the HRM yet/)).toBeInTheDocument();
  });
});
