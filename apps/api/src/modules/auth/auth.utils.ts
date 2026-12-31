import type { Request } from 'express';

export function getCookie(request: Request, name: string): string | null {
  const value: unknown = request.cookies?.[name];
  return typeof value === 'string' ? value : null;
}
