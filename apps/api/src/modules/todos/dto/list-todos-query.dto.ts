import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';
import { TodoOwnerQueryDto } from './todo-owner-query.dto';

export class ListTodosQueryDto extends TodoOwnerQueryDto {
  @ApiPropertyOptional({
    format: 'date-time',
    description: 'Range start (inclusive) on the deadline, created or completed time. Open todos are always kept.',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ format: 'date-time', description: 'Range end (exclusive).' })
  @IsOptional()
  @IsDateString()
  to?: string;
}
