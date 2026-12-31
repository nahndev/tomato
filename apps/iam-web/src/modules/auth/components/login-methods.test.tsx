import { startLogin } from "@/shared/lib/login-url";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginMethods } from "./login-methods";

vi.mock("@/shared/lib/login-url", () => ({ startLogin: vi.fn() }));

describe("LoginMethods", () => {
  beforeEach(() => {
    vi.mocked(startLogin).mockReset();
  });

  it("opens the form of a method and goes back", async () => {
    render(<LoginMethods interactionId="interaction-1" />);
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Continue with SSO" }));
    expect(screen.getByLabelText("Password")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Other ways to log in" }));
    expect(screen.getByRole("button", { name: "Continue with SSO" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
    expect(startLogin).not.toHaveBeenCalled();
  });

  it("starts a login when opened without an interaction", () => {
    render(<LoginMethods interactionId={null} />);
    expect(startLogin).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
