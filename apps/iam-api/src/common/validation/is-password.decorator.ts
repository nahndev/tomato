import { applyDecorators } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../common.constants';

export const IsNewPassword = () =>
  applyDecorators(IsString(), MinLength(PASSWORD_MIN_LENGTH), MaxLength(PASSWORD_MAX_LENGTH));

/** An existing password, whatever the rules were when it was set. */
export const IsPassword = () => applyDecorators(IsString(), MaxLength(PASSWORD_MAX_LENGTH));
