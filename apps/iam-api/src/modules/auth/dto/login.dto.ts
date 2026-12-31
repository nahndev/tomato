import { ApiProperty } from '@nestjs/swagger';
import { IsAccountEmail, IsPassword } from '../../../common';

export class LoginDto {
  @ApiProperty({ format: 'email' })
  @IsAccountEmail()
  email!: string;

  @ApiProperty()
  @IsPassword()
  password!: string;
}
