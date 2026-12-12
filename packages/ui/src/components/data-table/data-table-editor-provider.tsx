"use client";

import { createStoreContext } from "@tomato/store-context";

export interface DataTableEditorProviderProps {
  onRemove: (id: string) => void;
}

export interface DataTableEditorState {
  selectedId: string | null;
  isPointerInside: boolean;
  select: (id: string | null) => void;
  markPointerInside: () => void;
  removeSelected: () => void;
}

const DataTableEditorStore = createStoreContext<DataTableEditorProviderProps, DataTableEditorState>("DataTableEditor", {
  initState: (set, get) => ({
    selectedId: null,
    isPointerInside: false,
    select: (selectedId) => set({ selectedId }),
    markPointerInside: () => set({ isPointerInside: true }),
    removeSelected: () => {
      const { selectedId, onRemove } = get();
      if (!selectedId) return;
      set({ selectedId: null });
      onRemove(selectedId);
    },
  }),
});

export const DataTableEditorProvider = DataTableEditorStore.Provider;

export const useDataTableEditor = DataTableEditorStore.useSelector;

export const useDataTableEditorStore = DataTableEditorStore.useStoreApi;
