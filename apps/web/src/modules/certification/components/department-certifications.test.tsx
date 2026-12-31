import { ErrorCode } from "@/shared/constants/error-code.constants";
import { apiClient } from "@/shared/lib/api-client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "@tomato/ui";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CertificationStatus, CertificationValidity } from "../certification.constants";
import type { Certification } from "../certification.types";
import { DepartmentCertifications } from "./department-certifications";

const CERTIFICATION_URL = "/departments/sales/users/ada/certifications/first-aid";
const CERTIFICATION: Certification = {
  id: "first-aid",
  user: { id: "ada", name: "Ada", familyName: "Lovelace" },
  type: { id: "type", name: "First aid" },
  number: null,
  issuer: null,
  issuedOn: "2026-01-01T00:00:00.000Z",
  expiresOn: "2027-01-01T00:00:00.000Z",
  status: CertificationStatus.PENDING,
  validity: null,
  rejectReason: null,
  revokeReason: null,
  submittedAt: "2026-01-02T00:00:00.000Z",
  submittedBy: "ann@tomato.dev",
  reviewedAt: null,
  reviewedBy: null,
  revokedAt: null,
  revokedBy: null,
};

async function openCertification(changes: Partial<Certification>) {
  vi.spyOn(apiClient, "get").mockResolvedValue({
    data: { items: [{ ...CERTIFICATION, ...changes }], total: 1, page: 1, pageSize: 20 },
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DepartmentCertifications departmentId="sales" />
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Open First aid of Ada Lovelace" }));
  return { user, dialog: await screen.findByRole("dialog") };
}

const getActions = (dialog: HTMLElement) =>
  within(dialog)
    .getAllByRole("button")
    .map(({ textContent }) => textContent)
    .filter((label) => label !== "Close");

describe("DepartmentCertifications", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [{ status: CertificationStatus.DRAFT }, "Draft", ["Delete", "Edit", "Submit for approval"]],
    [{ status: CertificationStatus.PENDING }, "Pending", ["Reject", "Approve"]],
    [{ status: CertificationStatus.REJECTED }, "Rejected", ["Reopen as draft"]],
    [{ status: CertificationStatus.APPROVED, validity: CertificationValidity.ACTIVE }, "Active", ["Revoke"]],
    [{ status: CertificationStatus.APPROVED, validity: CertificationValidity.EXPIRED }, "Expired", ["Revoke"]],
    [{ status: CertificationStatus.APPROVED, validity: CertificationValidity.REVOKED }, "Revoked", []],
  ])("offers only the possible changes of %o", async (changes, badge, actions) => {
    const { dialog } = await openCertification(changes);
    expect(within(dialog).getByText(badge)).toBeInTheDocument();
    expect(getActions(dialog)).toEqual(actions);
  });

  it("asks for the reason of a rejection", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    const { user } = await openCertification({});

    await user.click(screen.getByRole("button", { name: "Reject" }));
    await user.click(screen.getByRole("button", { name: "Reject" }));
    expect(await screen.findByText("Enter a reason.")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Reason"), "Unreadable");
    await user.click(screen.getByRole("button", { name: "Reject" }));
    await waitFor(() => expect(post).toHaveBeenCalledWith(`${CERTIFICATION_URL}/reject`, { reason: "Unreadable" }));
  });

  it("explains a certification already reviewed by someone else", async () => {
    const error = vi.spyOn(toast, "error");
    vi.spyOn(apiClient, "post").mockRejectedValue(
      new AxiosError("", undefined, undefined, undefined, {
        data: { error: { code: ErrorCode.CONFLICT } },
      } as AxiosResponse),
    );
    const { user } = await openCertification({});

    await user.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(error).toHaveBeenCalledWith("This certification was changed by someone else"));
  });
});
