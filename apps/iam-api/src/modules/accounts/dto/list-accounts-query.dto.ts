import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';
import { IsUndefinable, PaginationQueryDto, Trim } from '../../../common';
import { SEARCH_MAX_LENGTH } from '../accounts.constants';

export class ListAccountsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Part of the email' })
  @IsUndefinable()
  @Trim()
  @IsString()
  @MaxLength(SEARCH_MAX_LENGTH)
  search?: string;
}
