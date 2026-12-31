export const testKitKeys = {
  all: ["test-kits"] as const,
  list: (search: string, page: number) => ["test-kits", "list", search, page] as const,
  detail: (id: string) => ["test-kits", "detail", id] as const,
  questions: (id: string) => ["test-kits", "questions", id] as const,
};
