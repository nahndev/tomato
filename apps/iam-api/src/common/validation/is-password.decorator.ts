import { applyDecorators } from '@nestjs/common';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@tomato/constants';
import { IsString, MaxLength, MinLength } from 'class-validator';

export const IsNewPassword = () =>
  applyDecorators(IsString(), MinLength(PASSWORD_MIN_LENGTH), MaxLength(PASSWORD_MAX_LENGTH));

/** An existing password, whatever the rules were when it was set. */
export const IsPassword = () => applyDecorators(IsString(), MaxLength(PASSWORD_MAX_LENGTH));
