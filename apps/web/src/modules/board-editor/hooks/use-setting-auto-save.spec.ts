import { AutoSaveStatus } from "@/shared/hooks/use-auto-save";
import { toast } from "@tomato/ui";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTO_SAVE_DELAY_MS } from "../board-editor.constants";
import { useSettingAutoSave } from "./use-setting-auto-save";

const render = (onSave: (value: string[]) => Promise<unknown>) =>
  renderHook(({ value }: { value: string[] | null }) => useSettingAutoSave(value, onSave), {
    initialProps: { value: ["a"] as string[] | null },
  });
const wait = () => act(() => vi.advanceTimersByTimeAsync(AUTO_SAVE_DELAY_MS));

describe("useSettingAutoSave", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("saves a change once the delay has passed, and nothing on open", async () => {
    const onSave = vi.fn(async () => undefined);
    const { result, rerender } = render(onSave);
    await wait();
    expect(onSave).not.toHaveBeenCalled();

    rerender({ value: ["a", "b"] });
    rerender({ value: ["a", "b", "c"] });
    await wait();
    expect(onSave).toHaveBeenCalledExactlyOnceWith(["a", "b", "c"]);
    expect(result.current).toBe(AutoSaveStatus.SAVED);
  });

  it("does not save an invalid value", async () => {
    const onSave = vi.fn(async () => undefined);
    const { rerender, unmount } = render(onSave);
    rerender({ value: null });
    await wait();
    unmount();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("saves the pending change when the page is left, and tells when that fails", async () => {
    const onError = vi.spyOn(toast, "error").mockReturnValue("");
    const onSave = vi.fn(async () => Promise.reject(new Error("offline")));
    const { rerender, unmount } = render(onSave);
    rerender({ value: [] });
    unmount();
    await wait();
    expect(onSave).toHaveBeenCalledExactlyOnceWith([]);
    expect(onError).toHaveBeenCalledTimes(1);
  });
});
