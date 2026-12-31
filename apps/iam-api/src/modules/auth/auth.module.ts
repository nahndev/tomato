import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AccountsModule } from '../accounts/accounts.module';
import { LoginAttemptsModule } from '../login-attempts/login-attempts.module';
import { OauthModule } from '../oauth/oauth.module';
import { InteractionsController } from './interactions.controller';
import { LoginService } from './login.service';
import { SessionGuard } from './session.guard';

@Module({
  imports: [AccountsModule, LoginAttemptsModule, OauthModule],
  controllers: [InteractionsController],
  providers: [LoginService, { provide: APP_GUARD, useClass: SessionGuard }],
})
export class AuthModule {}
