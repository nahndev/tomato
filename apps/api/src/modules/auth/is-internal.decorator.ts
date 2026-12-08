import { UseGuards, applyDecorators } from '@nestjs/common';
import { InternalAuthGuard } from './internal-auth.guard';
import { IsPublic } from './is-public.decorator';

// Skips the global session guard and authenticates with the internal key instead.
export const IsInternal = () => applyDecorators(IsPublic(), UseGuards(InternalAuthGuard));
