export const accountsKeys = {
  all: ["accounts"] as const,
  list: (search: string, page: number) => [...accountsKeys.all, search, page] as const,
};
