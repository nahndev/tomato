import { ApiProperty } from '@nestjs/swagger';
import { normalizeTodoTagName } from '@tomato/protocol';
import { Transform } from 'class-transformer';
import { createValidator, IsHexColor } from '../../../common';
import { TODO_TAG_NAME_MAX_LENGTH } from '../todos.constants';

const IsTodoTagName = createValidator('isTodoTagName', (value) => normalizeTodoTagName(value) !== null);

export class CreateTodoTagDto {
  @ApiProperty({
    maxLength: TODO_TAG_NAME_MAX_LENGTH,
    example: 'design',
    description: 'Letters, digits, `_` or `-`; stored lowercase without `#`',
  })
  @Transform(({ value }: { value: unknown }) => normalizeTodoTagName(value) ?? value)
  @IsTodoTagName()
  name!: string;

  @ApiProperty({ example: '#22c55e' })
  @IsHexColor()
  color!: string;
}
