import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class ListTodosQueryDto {
  @ApiPropertyOptional({
    format: 'date-time',
    description: 'Range start (inclusive) on the start, created or completed time. Open todos are always kept.',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ format: 'date-time', description: 'Range end (exclusive).' })
  @IsOptional()
  @IsDateString()
  to?: string;
}
