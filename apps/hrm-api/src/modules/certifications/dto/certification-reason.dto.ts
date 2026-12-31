import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../../common';
import { CERTIFICATION_REASON_MAX_LENGTH } from '../certifications.constants';

export class CertificationReasonDto {
  @ApiProperty({ minLength: 1, maxLength: CERTIFICATION_REASON_MAX_LENGTH })
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(CERTIFICATION_REASON_MAX_LENGTH)
  reason!: string;
}
