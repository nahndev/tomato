import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoginRedirect } from "./login-redirect";

const getRefresh = () => document.querySelector('meta[http-equiv="refresh"]')?.getAttribute("content");

describe("LoginRedirect", () => {
  it("opens the IAM login and keeps the page asked for", () => {
    render(<LoginRedirect next="/todos?view=all" />);
    expect(getRefresh()).toBe("0;url=/rest/core/auth/login?next=%2Ftodos%3Fview%3Dall");
  });

  it("waits for the user after a failed login, so it cannot loop", () => {
    render(<LoginRedirect error="failed" />);
    expect(getRefresh()).toBeUndefined();
    expect(screen.getByRole("link", { name: "Try again" })).toHaveAttribute("href", "/rest/core/auth/login?");
  });

  it("waits for the user after a logout, as IAM would log them in again", () => {
    render(<LoginRedirect next="/todos" isLoggedOut />);
    expect(getRefresh()).toBeUndefined();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/rest/core/auth/login?next=%2Ftodos");
    expect(screen.getByRole("link", { name: "Use another account" })).toHaveAttribute(
      "href",
      "/rest/core/auth/login?next=%2Ftodos&switchAccount=true",
    );
  });

  it("offers another account when this one has no access", () => {
    render(<LoginRedirect error="no-access" />);
    expect(getRefresh()).toBeUndefined();
    expect(screen.getByRole("link", { name: "Use another account" })).toHaveAttribute(
      "href",
      "/rest/core/auth/login?switchAccount=true",
    );
  });
});
