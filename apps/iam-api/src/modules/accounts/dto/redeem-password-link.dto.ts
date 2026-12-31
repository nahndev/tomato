import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';
import { IsNewPassword } from '../../../common';

export class RedeemPasswordLinkDto {
  @ApiProperty({ description: 'The token of the link' })
  @IsString()
  @MaxLength(100)
  token!: string;

  @ApiProperty()
  @IsNewPassword()
  password!: string;
}
