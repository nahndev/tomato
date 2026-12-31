import { ApiProperty } from '@nestjs/swagger';
import { IsNewPassword, IsPassword } from '../../../common';

export class ChangePasswordDto {
  @ApiProperty()
  @IsPassword()
  currentPassword!: string;

  @ApiProperty()
  @IsNewPassword()
  newPassword!: string;
}
