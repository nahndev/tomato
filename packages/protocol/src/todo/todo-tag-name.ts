import { TODO_TAG_NAME_MAX_LENGTH, TODO_TAG_PREFIX } from '@tomato/constants';

const NAME_PATTERN = /^[\p{L}\p{N}_-]+$/u;

export function normalizeTodoTagName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  const name = (trimmed.startsWith(TODO_TAG_PREFIX) ? trimmed.slice(TODO_TAG_PREFIX.length) : trimmed).toLowerCase();
  return NAME_PATTERN.test(name) && name.length <= TODO_TAG_NAME_MAX_LENGTH ? name : null;
}
