import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../../common';
import { TODO_TITLE_MAX_LENGTH } from '../todos.constants';

export class CreateTodoDto {
  @ApiProperty({ maxLength: TODO_TITLE_MAX_LENGTH, example: 'Send report' })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(TODO_TITLE_MAX_LENGTH)
  title!: string;

  @ApiPropertyOptional({ format: 'date-time', example: '2026-12-08T09:30:00.000Z' })
  @IsOptional()
  @IsDateString()
  startAt?: string;
}
