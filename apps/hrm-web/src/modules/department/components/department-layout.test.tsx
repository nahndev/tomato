import { ErrorCode } from "@/shared/constants/error-code.constants";
import { apiClient } from "@/shared/lib/api-client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DepartmentLayout } from "./department-layout";

const navigation = vi.hoisted(() => ({ pathname: "" }));
vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

function renderLayout() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DepartmentLayout departmentId="sales">content</DepartmentLayout>
    </QueryClientProvider>,
  );
}

describe("DepartmentLayout", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("marks the current page, users included", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { id: "sales", name: "Sales", deletedAt: null } });
    navigation.pathname = "/departments/sales/users/ada";
    renderLayout();

    expect(await screen.findByRole("link", { name: "Users" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Jobs" })).not.toHaveAttribute("aria-current");
    expect(await screen.findByText("content")).toBeInTheDocument();
  });

  it("names a deleted department in the sidebar", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { id: "sales", name: "Sales", deletedAt: "2026-12-31" } });
    renderLayout();

    expect(await screen.findByText("Sales (deleted)")).toBeInTheDocument();
  });

  it("explains a department that is not synced", async () => {
    vi.spyOn(apiClient, "get").mockRejectedValue(
      new AxiosError("", undefined, undefined, undefined, {
        data: { error: { code: ErrorCode.NOT_FOUND } },
      } as AxiosResponse),
    );
    renderLayout();

    expect(await screen.findByText(/not in the HRM yet/)).toBeInTheDocument();
    expect(screen.queryByText("content")).not.toBeInTheDocument();
  });
});
