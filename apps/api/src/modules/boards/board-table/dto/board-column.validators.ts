import { isUUID } from 'class-validator';
import { createValidator, isRecord } from '../../../../common';
import { ValueType } from '../../boards.constants';
import { BOARD_COLUMN_MAX_SIZE } from '../board-table.constants';

const VALUE_TYPES: readonly string[] = Object.values(ValueType);

function isColumnSize(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const { width, ...rest } = value;
  return (
    Object.keys(rest).length === 0 &&
    typeof width === 'number' &&
    Number.isInteger(width) &&
    width >= 1 &&
    width <= BOARD_COLUMN_MAX_SIZE
  );
}

function isColumnItems(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return Object.entries(value).every(([templateId, item]) => {
    if (!isUUID(templateId) || !isRecord(item)) return false;
    const { widgetId, property, ...rest } = item;
    return (
      Object.keys(rest).length === 0 &&
      typeof widgetId === 'string' &&
      widgetId.length > 0 &&
      typeof property === 'string' &&
      VALUE_TYPES.includes(property)
    );
  });
}

export const IsColumnSize = createValidator('isColumnSize', isColumnSize);

export const IsColumnItems = createValidator('isColumnItems', isColumnItems);
