import { ApiProperty } from '@nestjs/swagger';
import type { BoardColumnItem, ColumnSize } from '../../boards.types';
import { IsIn, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../../../common';
import { DisplayType } from '../../boards.constants';
import { BOARD_COLUMN_LABEL_MAX_LENGTH } from '../board-table.constants';
import { IsColumnItems, IsColumnSize } from './board-column.validators';

export class BoardColumnDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  id!: string;

  @ApiProperty({ enum: Object.values(DisplayType) })
  @IsIn(Object.values(DisplayType))
  type!: DisplayType;

  @ApiProperty({ type: 'object', properties: { width: { type: 'integer' } }, example: { width: 300 } })
  @IsColumnSize()
  size!: ColumnSize;

  @ApiProperty({ minLength: 1, maxLength: BOARD_COLUMN_LABEL_MAX_LENGTH })
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(BOARD_COLUMN_LABEL_MAX_LENGTH)
  label!: string;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'object', properties: { widgetId: { type: 'string' }, property: { type: 'string' } } },
  })
  @IsColumnItems()
  items!: Record<string, BoardColumnItem>;
}
