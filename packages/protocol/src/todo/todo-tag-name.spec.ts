import { describe, expect, it } from 'vitest';
import { normalizeTodoTagName } from './todo-tag-name';
import { TODO_TAG_NAME_MAX_LENGTH } from './todo.constants';

describe('normalizeTodoTagName', () => {
  it.each([
    ['design', 'design'],
    ['#Design', 'design'],
    ['  #q4-release_2 ', 'q4-release_2'],
    ['#Thiết-kế', 'thiết-kế'],
  ])('normalizes %j', (input, expected) => {
    expect(normalizeTodoTagName(input)).toBe(expected);
  });

  it.each([[''], ['#'], ['##design'], ['two words'], ['design!'], ['a'.repeat(TODO_TAG_NAME_MAX_LENGTH + 1)], [null], [42]])(
    'rejects %j',
    (input) => {
      expect(normalizeTodoTagName(input)).toBeNull();
    },
  );
});
