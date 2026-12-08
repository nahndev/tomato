import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';
import { Trim } from '../../../common';

export class LoginDto {
  @ApiProperty({ format: 'email', description: 'Email of an existing user' })
  @Trim()
  @IsEmail()
  email!: string;
}
