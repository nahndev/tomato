// Only a local path, so `?next=` cannot send the user to another site.
export function getSafeNextPath(next: string | null, fallback: string) {
  return next?.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
