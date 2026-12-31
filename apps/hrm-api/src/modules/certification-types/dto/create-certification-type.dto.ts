import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Max, Min, ValidateIf } from 'class-validator';
import { IsName, NAME_MAX_LENGTH, NAME_MIN_LENGTH, Trim } from '../../../common';
import {
  EXPIRING_SOON_DEFAULT_DAYS,
  EXPIRING_SOON_MAX_DAYS,
  EXPIRING_SOON_MIN_DAYS,
} from '../certification-types.constants';

export class CreateCertificationTypeDto {
  @ApiProperty({ minLength: NAME_MIN_LENGTH, maxLength: NAME_MAX_LENGTH })
  @Trim()
  @IsName()
  name!: string;

  @ApiPropertyOptional({
    type: Number,
    minimum: EXPIRING_SOON_MIN_DAYS,
    maximum: EXPIRING_SOON_MAX_DAYS,
    default: EXPIRING_SOON_DEFAULT_DAYS,
  })
  @ValidateIf(({ expiringSoonDays }: CreateCertificationTypeDto) => expiringSoonDays !== undefined)
  @IsInt()
  @Min(EXPIRING_SOON_MIN_DAYS)
  @Max(EXPIRING_SOON_MAX_DAYS)
  expiringSoonDays?: number;
}
