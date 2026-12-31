import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsEmail, IsOptional, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';
import { IsName, NAME_MAX_LENGTH, NAME_MIN_LENGTH, Trim } from '../../../common';
import { EMAIL_MAX_LENGTH, USER_EID_MAX_LENGTH, USER_MAX_JOBS, USER_TEL_PATTERN } from '../users.constants';

export class CreateUserDto {
  @ApiProperty({ minLength: NAME_MIN_LENGTH, maxLength: NAME_MAX_LENGTH })
  @Trim()
  @IsName()
  name!: string;

  @ApiProperty({ format: 'email', maxLength: EMAIL_MAX_LENGTH })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(EMAIL_MAX_LENGTH)
  email!: string;

  @ApiProperty({ type: [String], format: 'uuid', minItems: 1, maxItems: USER_MAX_JOBS })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(USER_MAX_JOBS)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  jobIds!: string[];

  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: USER_EID_MAX_LENGTH })
  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(USER_EID_MAX_LENGTH)
  eid?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, minLength: NAME_MIN_LENGTH, maxLength: NAME_MAX_LENGTH })
  @IsOptional()
  @Trim()
  @IsName()
  familyName?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, pattern: USER_TEL_PATTERN.source })
  @IsOptional()
  @Trim()
  @Matches(USER_TEL_PATTERN)
  tel?: string | null;
}
