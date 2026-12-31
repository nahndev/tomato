import { AccountRole } from "@/shared/constants/account.constants";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { startLogin } from "@/shared/lib/login-url";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Account } from "../auth.types";
import { getMe } from "../services/auth.service";
import { AccountLayout } from "./account-layout";

const navigation = vi.hoisted(() => ({ search: "", replace: vi.fn() }));

vi.mock("../services/auth.service", () => ({ getMe: vi.fn(), logout: vi.fn() }));
vi.mock("@/shared/lib/login-url", () => ({ startLogin: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/account",
  useRouter: () => ({ replace: navigation.replace }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const unauthorized = new AxiosError("", undefined, undefined, undefined, {
  data: { error: { code: ErrorCode.UNAUTHORIZED } },
} as AxiosResponse);

function renderLayout(search = "") {
  navigation.search = search;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountLayout>content</AccountLayout>
    </QueryClientProvider>,
  );
}

describe("AccountLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts a login without a session", async () => {
    vi.mocked(getMe).mockRejectedValue(unauthorized);
    renderLayout();
    await waitFor(() => expect(startLogin).toHaveBeenCalledOnce());
    expect(screen.queryByText("content")).not.toBeInTheDocument();
  });

  it("does not start another login after a refused one", async () => {
    vi.mocked(getMe).mockRejectedValue(unauthorized);
    renderLayout("error=access_denied");
    expect(await screen.findByRole("button", { name: "Log in again" })).toBeInTheDocument();
    expect(startLogin).not.toHaveBeenCalled();
  });

  it("links to the accounts for admins only, and cleans the URL after a login", async () => {
    vi.mocked(getMe).mockResolvedValue({ email: "ann@tomato.com", role: AccountRole.MEMBER } as Account);
    renderLayout("iss=http://iam.test");
    expect(await screen.findByText("content")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Accounts" })).not.toBeInTheDocument();
    expect(navigation.replace).toHaveBeenCalledWith("/account");
  });
});
