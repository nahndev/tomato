import type { PaginatedResponse } from "@/shared/types/api.types";

/** Largest page the api accepts. */
export const MAX_PAGE_SIZE = 100;

/** Reads every page, for a select that offers all the items. */
export async function listAll<T>(listPage: (page: number) => Promise<PaginatedResponse<T>>): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page += 1) {
    const result = await listPage(page);
    items.push(...result.items);
    if (result.items.length === 0 || items.length >= result.total) return items;
  }
}
