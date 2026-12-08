import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';
import { TodoOwnerQueryDto } from './todo-owner-query.dto';

export class ListTodoHistoryQueryDto extends IntersectionType(PaginationQueryDto, TodoOwnerQueryDto) {
  @ApiProperty({ format: 'date-time', description: 'Keep todos completed before it (exclusive).' })
  @IsDateString()
  before!: string;
}
