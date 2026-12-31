import { ErrorCode } from "@/shared/constants/error-code.constants";
import { apiClient } from "@/shared/lib/api-client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "@tomato/ui";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { JobList } from "./job-list";

const conflict = new AxiosError("", undefined, undefined, undefined, {
  data: { error: { code: ErrorCode.CONFLICT } },
} as AxiosResponse);

describe("JobList", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({
      data:
        url === "/departments/sales"
          ? { id: "sales", name: "Sales", deletedAt: null }
          : { items: [{ id: "nurse", name: "Nurse" }], total: 1, page: 1, pageSize: 20 },
    }));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <JobList departmentId="sales" />
      </QueryClientProvider>,
    );
  });

  it("renames a job from its row and explains a duplicate", async () => {
    const user = userEvent.setup();
    const patch = vi.spyOn(apiClient, "patch").mockRejectedValue(conflict);

    await user.click(await screen.findByRole("button", { name: "Edit Nurse" }));
    await user.clear(screen.getByLabelText("Name"));
    await user.type(screen.getByLabelText("Name"), "Medic");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("This name is already in use.");
    expect(patch).toHaveBeenCalledWith("/departments/sales/jobs/nurse", { name: "Medic" });
  });

  it("explains why a job in use stays", async () => {
    const user = userEvent.setup();
    const error = vi.spyOn(toast, "error");
    vi.spyOn(apiClient, "delete").mockRejectedValue(conflict);

    await user.click(await screen.findByRole("button", { name: "Delete Nurse" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() => expect(error).toHaveBeenCalledWith("“Nurse” cannot be deleted: a user still has it."));
  });
});
