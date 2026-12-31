import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { SidebarShell } from "./sidebar-shell";

it("keeps the plain logo without a subtitle", () => {
  render(<SidebarShell>{null}</SidebarShell>);

  const logo = screen.getByRole("link", { name: "Tomato" });
  expect(logo).toHaveAttribute("href", "/system");
  expect(logo.textContent).toBe("");
});
