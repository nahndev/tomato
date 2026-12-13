import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User, UserSetting } from "@/modules/user";
import { apiClient } from "@/shared/lib/api-client";
import { authKeys } from "../auth.keys";
import { usePins } from "./use-pins";

vi.mock("@/shared/lib/api-client", () => ({
  apiClient: { get: vi.fn(), put: vi.fn() },
  getApiError: vi.fn(),
}));

const BOARD = { icon: "square-kanban", label: "Leads", link: "/system/boards/1/submissions" };
const TODOS = { icon: "list-todo", label: "Todos", link: "/todos" };
const MAPS = { icon: "map", label: "Maps", link: "/system/maps" };
const USER = { id: "user", departmentId: "department", setting: {} } as User;

function renderPins() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  queryClient.setQueryData(authKeys.me, USER);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => usePins(), { wrapper });
}

describe("usePins", () => {
  beforeEach(() => {
    vi.mocked(apiClient.put).mockReset();
    vi.mocked(apiClient.put).mockImplementation(async (_url, setting) => ({
      data: { ...USER, setting: setting as UserSetting },
    }));
  });

  it("pins at the end and unpins on a second toggle", async () => {
    const { result } = renderPins();

    await act(async () => result.current.toggle(BOARD));
    await act(async () => result.current.toggle(TODOS));
    await waitFor(() => expect(result.current.pins.map(({ link }) => link)).toEqual([BOARD.link, TODOS.link]));
    expect(result.current.isPinned(BOARD.link)).toBe(true);

    await act(async () => result.current.toggle(BOARD));
    await waitFor(() => expect(result.current.pins.map(({ link }) => link)).toEqual([TODOS.link]));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledTimes(3));
    expect(apiClient.put).toHaveBeenLastCalledWith("/auth/me/setting", {
      pins: [expect.objectContaining({ ...TODOS, idx: expect.any(String) })],
    });
  });

  it("moves a pin to another position", async () => {
    const { result } = renderPins();
    await act(async () => result.current.toggle(BOARD));
    await act(async () => result.current.toggle(TODOS));
    await act(async () => result.current.toggle(MAPS));

    await act(async () => result.current.move(MAPS.link, 0));
    await waitFor(() => expect(result.current.pins.map(({ link }) => link)).toEqual([MAPS.link, BOARD.link, TODOS.link]));

    await act(async () => result.current.move(MAPS.link, 2));
    await waitFor(() => expect(result.current.pins.map(({ link }) => link)).toEqual([BOARD.link, TODOS.link, MAPS.link]));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledTimes(5));
  });
});
