import { apiClient } from "@/shared/lib/api-client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QuestionType } from "../exam.constants";
import { useQuestions } from "./use-questions";

const toQuestion = (id: string) => ({ id, type: QuestionType.TRUE_FALSE, content: id, options: [], answer: true });
let savedIds: string[];

async function renderQuestions() {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useQuestions("kit"), { wrapper });
  await waitFor(() => expect(result.current.questions).toHaveLength(3));
  return { getIds: () => result.current.questions.map(({ id }) => id), result };
}

describe("useQuestions", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    savedIds = ["a", "b", "c"];
    vi.spyOn(apiClient, "get").mockImplementation(async () => ({ data: savedIds.map(toQuestion) }));
  });

  it("moves a question at once and saves the whole order", async () => {
    let resolve: (response: object) => void = () => {};
    const put = vi.spyOn(apiClient, "put").mockReturnValue(new Promise((done) => (resolve = done)));
    const { result, getIds } = await renderQuestions();

    act(() => void result.current.move("a", 2));

    await waitFor(() => expect(getIds()).toEqual(["b", "c", "a"]));
    expect(put).toHaveBeenCalledExactlyOnceWith("/test-kits/kit/questions/order", { questionIds: ["b", "c", "a"] });

    savedIds = ["b", "c", "a"];
    await act(async () => resolve({}));
    expect(getIds()).toEqual(["b", "c", "a"]);
  });

  it("goes back to the saved order when the new one is refused", async () => {
    vi.spyOn(apiClient, "put").mockRejectedValue(new Error());
    const { result, getIds } = await renderQuestions();

    await act(() => expect(result.current.move("a", 2)).rejects.toThrow());

    await waitFor(() => expect(getIds()).toEqual(["a", "b", "c"]));
  });
});
