import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { IsUndefinable } from '../../../common';
import { AccountRole, AccountStatus } from '../accounts.constants';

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
