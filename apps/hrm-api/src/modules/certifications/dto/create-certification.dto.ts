import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import { IsDateOnly, Trim } from '../../../common';
import { CERTIFICATION_ISSUER_MAX_LENGTH, CERTIFICATION_NUMBER_MAX_LENGTH } from '../certifications.constants';

export class CreateCertificationDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  typeId!: string;

  @ApiProperty({ format: 'date', description: 'Not in the future' })
  @IsDateOnly()
  issuedOn!: string;

  @ApiPropertyOptional({ type: String, format: 'date', nullable: true, description: 'Last valid day' })
  @IsOptional()
  @IsDateOnly()
  expiresOn?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: CERTIFICATION_NUMBER_MAX_LENGTH })
  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(CERTIFICATION_NUMBER_MAX_LENGTH)
  number?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: CERTIFICATION_ISSUER_MAX_LENGTH })
  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(CERTIFICATION_ISSUER_MAX_LENGTH)
  issuer?: string | null;
}
