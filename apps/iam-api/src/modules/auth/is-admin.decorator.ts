import { SetMetadata } from '@nestjs/common';
import { IS_ADMIN_KEY } from './auth.constants';

export const IsAdmin = () => SetMetadata(IS_ADMIN_KEY, true);
