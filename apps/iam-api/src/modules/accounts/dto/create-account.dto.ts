import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountRole } from '@tomato/constants';
import { IsIn } from 'class-validator';
import { IsAccountEmail, IsUndefinable } from '../../../common';

export class CreateAccountDto {
  @ApiProperty({ format: 'email' })
  @IsAccountEmail()
  email!: string;

  @ApiPropertyOptional({ enum: AccountRole, default: AccountRole.MEMBER })
  @IsUndefinable()
  @IsIn(Object.values(AccountRole))
  role?: AccountRole;
}
