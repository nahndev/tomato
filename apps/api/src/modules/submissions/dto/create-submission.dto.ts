import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { Trim } from '../../../common';
import { SUBMISSION_TITLE_MAX_LENGTH } from '../submissions.constants';

export class CreateSubmissionDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  templateId!: string;

  @ApiPropertyOptional({ maxLength: SUBMISSION_TITLE_MAX_LENGTH, default: '' })
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(SUBMISSION_TITLE_MAX_LENGTH)
  title?: string;
}
