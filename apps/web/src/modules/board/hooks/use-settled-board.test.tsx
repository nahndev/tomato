import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { expect, it, vi } from "vitest";
import { boardKeys } from "../board.keys";
import type { Board } from "../board.types";
import { updateBoard } from "../services/boards.service";
import { useBoard } from "./use-board";
import { useSettledBoard } from "./use-settled-board";

vi.mock("../services/boards.service");

const ID = "board";
const createBoard = (name: string) => ({ id: ID, name }) as Board;

function LeavingPage() {
  const { update } = useBoard(ID);
  useEffect(() => () => void update({ name: "New" }), []);
  return null;
}

function NextPage() {
  const { board } = useSettledBoard(ID);
  return <p>{board?.name ?? "Waiting"}</p>;
}

it("waits for the save of the page just left before it gives the board", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(boardKeys.detail(ID), createBoard("Old"));
  let finish: (board: Board) => void = () => {};
  vi.mocked(updateBoard).mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const show = (page: React.ReactNode) => <QueryClientProvider client={client}>{page}</QueryClientProvider>;

  const { rerender } = render(show(<LeavingPage />));
  rerender(show(<NextPage key="next" />));
  await act(async () => {});
  expect(screen.getByText("Waiting")).toBeInTheDocument();

  await act(async () => finish(createBoard("New")));
  expect(await screen.findByText("New")).toBeInTheDocument();
  expect(screen.queryByText("Old")).not.toBeInTheDocument();
});
