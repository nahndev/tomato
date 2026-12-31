import { apiClient } from "@/shared/lib/api-client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Department } from "../department.types";
import { DepartmentList } from "./department-list";

vi.mock("@/shared/lib/api-client", () => ({
  apiClient: { get: vi.fn(), patch: vi.fn(), delete: vi.fn() },
  getApiError: vi.fn(),
}));

const DATE = "2026-11-07T00:00:00.000Z";
const SALES: Department = { id: "sales", name: "Sales", createdAt: DATE, updatedAt: DATE, deletedAt: null };
const SUPPORT: Department = { id: "support", name: "Support", createdAt: DATE, updatedAt: DATE, deletedAt: DATE };

function renderList(searchParams = "") {
  render(
    <NuqsTestingAdapter searchParams={searchParams} hasMemory>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <DepartmentList />
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  );
}

describe("DepartmentList", () => {
  beforeEach(() => {
    vi.mocked(apiClient.get).mockReset();
    vi.mocked(apiClient.patch).mockReset();
    vi.mocked(apiClient.delete).mockReset();
    vi.mocked(apiClient.get).mockResolvedValue({
      data: { items: [SALES, SUPPORT], total: 2, page: 1, pageSize: 100 },
    });
  });

  it("opens the workspace from the row", async () => {
    renderList();

    expect(await screen.findByRole("link", { name: "Sales" })).toHaveAttribute("href", "/departments/sales");
  });

  it("opens the HRM of the department from its icon", async () => {
    renderList();

    expect(await screen.findByRole("link", { name: "Open the HRM of Sales" })).toHaveAttribute(
      "href",
      "http://localhost:3010/departments/sales",
    );
  });

  it("dims a deleted department and gives it no link or actions", async () => {
    renderList();

    expect(await screen.findByText("Support")).toHaveClass("opacity-50");
    expect(screen.getByText("Sales")).not.toHaveClass("opacity-50");
    expect(screen.getByText(/^Deleted /)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Support" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Open the HRM of Support" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Support" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete Support" })).not.toBeInTheDocument();
  });

  it("edits the department in a drawer that auto-saves", async () => {
    const user = userEvent.setup();
    vi.mocked(apiClient.patch).mockResolvedValue({ data: SALES });
    renderList();

    await user.click(await screen.findByRole("button", { name: "Edit Sales" }));
    const name = await screen.findByLabelText("Name");
    expect(name).toHaveValue("Sales");
    await user.type(name, " EU");

    await waitFor(() => expect(apiClient.patch).toHaveBeenCalledWith("/departments/sales", { name: "Sales EU" }), {
      timeout: 2000,
    });
  });

  it("does not open the drawer of a deleted department", async () => {
    renderList("?department=support");

    expect(await screen.findByText("Support")).toBeInTheDocument();
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
  });

  it("deletes after a confirmation", async () => {
    const user = userEvent.setup();
    vi.mocked(apiClient.delete).mockResolvedValue({});
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete Sales" }));
    expect(apiClient.delete).not.toHaveBeenCalled();
    await user.click(await screen.findByRole("button", { name: "Delete" }));

    await waitFor(() => expect(apiClient.delete).toHaveBeenCalledWith("/departments/sales"));
  });
});
