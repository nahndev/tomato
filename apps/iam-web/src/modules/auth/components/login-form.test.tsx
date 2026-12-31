import { ErrorCode } from "@/shared/constants/error-code.constants";
import { startLogin } from "@/shared/lib/login-url";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { login } from "../services/auth.service";
import { LoginForm } from "./login-form";

vi.mock("../services/auth.service", () => ({ login: vi.fn() }));
vi.mock("@/shared/lib/login-url", () => ({ startLogin: vi.fn() }));

const createError = (code: ErrorCode) =>
  new AxiosError("", undefined, undefined, undefined, { data: { error: { code } } } as AxiosResponse);

async function submit() {
  render(<LoginForm interactionId="interaction-1" />);
  await userEvent.type(screen.getByLabelText("Email"), "ann@tomato.com");
  await userEvent.type(screen.getByLabelText("Password"), "a-password");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    vi.mocked(login).mockReset();
  });

  it("opens the URL returned by a login", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    vi.mocked(login).mockResolvedValue("http://iam.test/oauth/authorize/1");
    await submit();
    expect(login).toHaveBeenCalledWith("interaction-1", { email: "ann@tomato.com", password: "a-password" });
    expect(assign).toHaveBeenCalledWith("http://iam.test/oauth/authorize/1");
    vi.unstubAllGlobals();
  });

  it.each([
    [ErrorCode.UNAUTHORIZED, "Wrong email or password."],
    [ErrorCode.TOO_MANY_REQUESTS, "Too many attempts. Try again in 15 minutes."],
    [ErrorCode.INTERNAL_ERROR, "Could not log in. Try again."],
  ])("explains %s and allows another try", async (code, message) => {
    vi.mocked(login).mockRejectedValue(createError(code));
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
  });

  it("replaces the form when the login has expired", async () => {
    vi.mocked(login).mockRejectedValue(createError(ErrorCode.NOT_FOUND));
    await submit();
    expect(await screen.findByText("This login has expired")).toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  });

  it("starts a login when opened without an interaction", () => {
    render(<LoginForm interactionId={null} />);
    expect(startLogin).toHaveBeenCalledOnce();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  });
});
