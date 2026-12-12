"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Button, DataState, toast, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useMaps } from "../hooks/use-maps";
import { MapCard } from "./map-card";
import { MapFormDialog } from "./map-form-dialog";

export function MapList() {
  const { maps, isLoading, hasError, add, rename, remove } = useMaps();
  const query = useSearchValue();

  const normalizedQuery = query.toLowerCase();
  const visibleMaps = maps.filter((map) =>
    map.name.toLowerCase().includes(normalizedQuery),
  );

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the map");
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <PageActionPortal>
        <MapFormDialog onSubmit={add}>
          <Button>
            <PlusIcon className="size-4" strokeWidth={2} />
            <Typography>New map</Typography>
          </Button>
        </MapFormDialog>
      </PageActionPortal>

      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={visibleMaps.length === 0}
        errorMessage="Could not load the maps."
        emptyMessage={maps.length === 0 ? "No maps yet." : "No map matches."}
      >
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
          {visibleMaps.map((map) => (
            <MapCard key={map.id} map={map} onRename={rename} onDelete={handleDelete} />
          ))}
        </ul>
      </DataState>
    </div>
  );
}
