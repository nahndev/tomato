import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LoginMethods } from "./login-methods";

const goBack = () => userEvent.click(screen.getByRole("button", { name: "Other ways to log in" }));

describe("LoginMethods", () => {
  it("waits for a click, then opens IAM and keeps the page asked for", () => {
    render(<LoginMethods next="/todos?view=all" />);
    expect(document.querySelector('meta[http-equiv="refresh"]')).toBeNull();
    expect(screen.getByRole("link", { name: "Continue with SSO" })).toHaveAttribute(
      "href",
      "/rest/core/auth/login?next=%2Ftodos%3Fview%3Dall",
    );
    expect(screen.getByRole("link", { name: "Use another account" })).toHaveAttribute(
      "href",
      "/rest/core/auth/login?next=%2Ftodos%3Fview%3Dall&switchAccount=true",
    );
  });

  it("shows the PIN screen, which takes digits only and logs nobody in", async () => {
    render(<LoginMethods />);
    await userEvent.click(screen.getByRole("button", { name: "Continue with PIN" }));
    const input = screen.getByLabelText("PIN");
    await userEvent.type(input, "12ab34");
    expect(input).toHaveValue("1234");
    expect(input).toHaveAttribute("type", "password");
    expect(screen.getByText("PIN login is not available yet.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log in" })).toBeDisabled();
    await goBack();
    expect(screen.getByRole("link", { name: "Continue with SSO" })).toBeInTheDocument();
  });

  it("shows the RFID screen and goes back", async () => {
    render(<LoginMethods />);
    await userEvent.click(screen.getByRole("button", { name: "Continue with RFID" }));
    expect(screen.getByText("RFID login is not available yet.")).toBeInTheDocument();
    await goBack();
    expect(screen.getByRole("link", { name: "Continue with SSO" })).toBeInTheDocument();
  });

  it.each([
    ["no-access", "No access"],
    ["failed", "Could not log in"],
  ])("explains the error %s above the methods", (error, title) => {
    render(<LoginMethods error={error} />);
    expect(screen.getByRole("alert")).toHaveTextContent(title);
    expect(screen.getByRole("link", { name: "Continue with SSO" })).toBeInTheDocument();
  });
});
