import { SYSTEM_NAV_ITEMS, type SystemNavGroup } from "@/modules/system";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceSidebar } from "./workspace-sidebar";

const { appSidebar, useDepartmentMenu } = vi.hoisted(() => ({ appSidebar: vi.fn(), useDepartmentMenu: vi.fn() }));

vi.mock("@/modules/system", async () => ({
  ...(await vi.importActual("@/modules/system/system.constants")),
  AppSidebar: (props: { items: SystemNavGroup[] }) => {
    appSidebar(props.items);
    return null;
  },
}));
vi.mock("@/modules/department", async () => ({
  ...(await vi.importActual("@/modules/department/department.utils")),
  useDepartmentMenu,
}));

function renderLinks() {
  render(<WorkspaceSidebar />);
  return (appSidebar.mock.lastCall?.[0] as SystemNavGroup[]).flatMap((group) => group.children);
}

describe("WorkspaceSidebar", () => {
  beforeEach(() => appSidebar.mockReset());

  it("puts the departments under the Departments link only", () => {
    useDepartmentMenu.mockReturnValue({ departments: [{ id: "1", name: "Sales" }] });
    const links = renderLinks();

    expect(links.filter(({ children }) => children?.length).map(({ label }) => label)).toEqual(["Departments"]);
    expect(links.find(({ label }) => label === "Departments")?.children).toMatchObject([
      { label: "Sales", href: "/departments/1" },
    ]);
  });

  it("keeps the static links while there are no departments", () => {
    useDepartmentMenu.mockReturnValue({ departments: [] });

    expect(renderLinks().map(({ label }) => label)).toEqual(
      SYSTEM_NAV_ITEMS.flatMap((group) => group.children).map(({ label }) => label),
    );
  });
});
