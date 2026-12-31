import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
const MANAGEMENT: SystemNavGroup[] = [
  {
    label: "Management",
    children: [
      {
        label: "Departments",
        href: "/system/departments",
        icon: NavIcon.BUILDING,
        children: [{ label: "Sales", href: "/system/departments/1", icon: NavIcon.BUILDING }],
      },
      { label: "Settings", href: "/system/settings", icon: NavIcon.SETTINGS, children: [] },
    ],
  },
];

function renderManagement() {
  render(
    <SidebarNavStore.Provider>
      <SidebarNav items={MANAGEMENT} />
    </SidebarNavStore.Provider>,
  );
}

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

  it("toggles the submenu, collapsed by default, without selecting its parent", async () => {
    vi.mocked(usePathname).mockReturnValue("/system/boards");
    renderManagement();
    const toggle = screen.getByRole("button", { name: "Toggle Departments" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Sales" })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Sales" })).toHaveAttribute("href", "/system/departments/1");
    expect(toggle.closest("a")).toBeNull();

    await userEvent.keyboard("{Enter}");
    expect(screen.queryByRole("link", { name: "Sales" })).not.toBeInTheDocument();
  });

  it("shows no toggle for a link without children", () => {
    vi.mocked(usePathname).mockReturnValue("/system/boards");
    renderManagement();

    expect(screen.queryByRole("button", { name: "Toggle Settings" })).not.toBeInTheDocument();
  });

  it("selects the most specific link across both levels", async () => {
    vi.mocked(usePathname).mockReturnValue("/system/departments/1");
    renderManagement();
    await userEvent.click(screen.getByRole("button", { name: "Toggle Departments" }));

    expect(screen.getByRole("link", { name: "Sales" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Departments" })).not.toHaveAttribute("aria-current");
  });
});
