import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class TodoOwnerQueryDto {
  @ApiPropertyOptional({ format: 'uuid', description: "Keep one user's todos; every user's when left out." })
  @IsOptional()
  @IsUUID()
  ownerId?: string;
}
