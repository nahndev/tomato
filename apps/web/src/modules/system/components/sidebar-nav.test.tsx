import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NavIcon, type SystemNavGroup } from "../system.constants";
import { SidebarNav } from "./sidebar-nav";
import { SidebarNavStore } from "./sidebar-nav-store";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

const FORMS: SystemNavGroup[] = [
  { label: "Forms", children: [{ label: "Boards", href: "/system/boards", icon: NavIcon.SQUARE_KANBAN }] },
];
const BOARDS: SystemNavGroup[] = [
  { label: "Boards", children: [{ label: "Leads", href: "/system/boards/1/submissions", icon: NavIcon.SQUARE_KANBAN }] },
];

function renderSidebar() {
  render(
    <SidebarNavStore.Provider>
      <SidebarNav items={FORMS} />
      <SidebarNav items={BOARDS} />
    </SidebarNavStore.Provider>,
  );
}

describe("SidebarNav", () => {
  beforeEach(() => vi.mocked(usePathname).mockReset());

  it("selects only the most specific link across the sidebar's navs", () => {
    vi.mocked(usePathname).mockReturnValue("/system/boards/1/submissions");
    renderSidebar();

    expect(screen.getByRole("link", { name: "Leads" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Boards" })).not.toHaveAttribute("aria-current");
  });

  it("selects a link for its nested pages when no other link matches", () => {
    vi.mocked(usePathname).mockReturnValue("/system/boards/1/settings/columns");
    renderSidebar();

    expect(screen.getByRole("link", { name: "Boards" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Leads" })).not.toHaveAttribute("aria-current");
  });
});
