import { Module } from '@nestjs/common';
import { LoginAttemptsRepository } from './login-attempts.repository';
import { LoginAttemptsService } from './login-attempts.service';

@Module({
  providers: [LoginAttemptsRepository, LoginAttemptsService],
  exports: [LoginAttemptsService],
})
export class LoginAttemptsModule {}
