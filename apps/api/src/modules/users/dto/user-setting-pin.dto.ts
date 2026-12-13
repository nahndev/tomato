import { ApiProperty } from '@nestjs/swagger';
import { USER_PIN_FIELD_MAX_LENGTH } from '@tomato/constants';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../../common';

export class UserSettingPinDto {
  @ApiProperty({ minLength: 1, maxLength: USER_PIN_FIELD_MAX_LENGTH })
  @IsString()
  @MinLength(1)
  @MaxLength(USER_PIN_FIELD_MAX_LENGTH)
  icon!: string;

  @ApiProperty({ minLength: 1, maxLength: USER_PIN_FIELD_MAX_LENGTH })
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(USER_PIN_FIELD_MAX_LENGTH)
  label!: string;

  @ApiProperty({ minLength: 1, maxLength: USER_PIN_FIELD_MAX_LENGTH })
  @IsString()
  @MinLength(1)
  @MaxLength(USER_PIN_FIELD_MAX_LENGTH)
  link!: string;

  @ApiProperty({ minLength: 1, maxLength: USER_PIN_FIELD_MAX_LENGTH })
  @IsString()
  @MinLength(1)
  @MaxLength(USER_PIN_FIELD_MAX_LENGTH)
  idx!: string;
}
