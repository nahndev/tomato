import { ApiPropertyOptional } from '@nestjs/swagger';
import { AccountRole, AccountStatus } from '@tomato/constants';
import { IsIn } from 'class-validator';
import { IsUndefinable } from '../../../common';

export class UpdateAccountDto {
  @ApiPropertyOptional({ enum: AccountStatus })
  @IsUndefinable()
  @IsIn(Object.values(AccountStatus))
  status?: AccountStatus;

  @ApiPropertyOptional({ enum: AccountRole })
  @IsUndefinable()
  @IsIn(Object.values(AccountRole))
  role?: AccountRole;
}
