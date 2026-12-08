import { ApiProperty } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';

export class ListTodoHistoryQueryDto extends PaginationQueryDto {
  @ApiProperty({ format: 'date-time', description: 'Keep todos completed before it (exclusive).' })
  @IsDateString()
  before!: string;
}
