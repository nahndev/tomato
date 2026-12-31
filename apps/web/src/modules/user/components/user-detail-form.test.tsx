import { apiClient } from "@/shared/lib/api-client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { USER_AUTO_SAVE_DELAY } from "../user.constants";
import type { User } from "../user.types";
import { UserDetailForm } from "./user-detail-form";

const DATE = "2026-12-31T00:00:00.000Z";
const NURSE = { id: "nurse", name: "Nurse" };
const MEDIC = { id: "medic", name: "Medic" };
const USER: User = {
  id: "user",
  departmentId: "sales",
  eid: null,
  name: "Ann",
  familyName: null,
  email: "ann@example.com",
  tel: null,
  accountId: null,
  avatarFileId: null,
  setting: {},
  addresses: [],
  roles: [],
  jobs: [{ job: NURSE }],
  createdAt: DATE,
  updatedAt: DATE,
};

describe("UserDetailForm", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
      const items = url === "/departments/sales/jobs" ? [MEDIC, NURSE] : [];
      return { data: { items, total: items.length, page: 1, pageSize: 100 } };
    });
  });

  it("saves the chosen jobs like the other fields", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <UserDetailForm user={USER} onSubmit={onSubmit} />
      </QueryClientProvider>,
    );

    const jobs = await screen.findByRole("combobox", { name: "Jobs" });
    expect(jobs).toHaveTextContent("Nurse");
    await user.click(jobs);
    // jsdom has no layout, so the virtual list shows no option to click.
    await user.type(screen.getByLabelText("Search jobs"), "med{Enter}");
    await user.click(screen.getByRole("button", { name: "Apply 2" }));

    await waitFor(
      () => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ jobIds: ["nurse", "medic"] })),
      { timeout: USER_AUTO_SAVE_DELAY + 1000 },
    );
  });
});
