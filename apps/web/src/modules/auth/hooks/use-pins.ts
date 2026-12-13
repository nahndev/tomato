"use client";

import type { User, UserSettingPin } from "@/modules/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { generateKeyBetween } from "fractional-indexing";
import { useMemo } from "react";
import { authKeys } from "../auth.keys";
import { saveSetting } from "../services/auth.service";
import { useSession } from "./use-session";

function sortPins(pins: UserSettingPin[]): UserSettingPin[] {
  return [...pins].sort((a, b) => (a.idx < b.idx ? -1 : a.idx > b.idx ? 1 : 0));
}

export function usePins() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const pins = useMemo(() => sortPins(user?.setting.pins ?? []), [user]);

  const mutation = useMutation({
    mutationFn: saveSetting,
    scope: { id: "auth-setting" },
    onError: () => queryClient.invalidateQueries({ queryKey: authKeys.me }),
  });

  function save(update: (current: UserSettingPin[]) => UserSettingPin[]) {
    const current = queryClient.getQueryData<User>(authKeys.me);
    if (!current) return;
    const setting = { ...current.setting, pins: update(sortPins(current.setting.pins ?? [])) };
    queryClient.setQueryData<User>(authKeys.me, { ...current, setting });
    mutation.mutate(setting);
  }

  return {
    pins,
    isPinned: (link: string) => pins.some((pin) => pin.link === link),
    toggle: (pin: Omit<UserSettingPin, "idx">) =>
      save((current) =>
        current.some(({ link }) => link === pin.link)
          ? current.filter(({ link }) => link !== pin.link)
          : [...current, { ...pin, idx: generateKeyBetween(current.at(-1)?.idx ?? null, null) }],
      ),
    move: (link: string, targetIndex: number) =>
      save((current) => {
        const reordered = current.filter((pin) => pin.link !== link);
        const moved = current.find((pin) => pin.link === link);
        if (!moved || current.indexOf(moved) === targetIndex) return current;
        const idx = generateKeyBetween(reordered[targetIndex - 1]?.idx ?? null, reordered[targetIndex]?.idx ?? null);
        return current.map((pin) => (pin === moved ? { ...pin, idx } : pin));
      }),
  };
}
