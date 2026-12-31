import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { IsAccountEmail, IsUndefinable } from '../../../common';
import { AccountRole } from '../accounts.constants';

export class CreateAccountDto {
  @ApiProperty({ format: 'email' })
  @IsAccountEmail()
  email!: string;

  @ApiPropertyOptional({ enum: AccountRole, default: AccountRole.MEMBER })
  @IsUndefinable()
  @IsIn(Object.values(AccountRole))
  role?: AccountRole;
}
