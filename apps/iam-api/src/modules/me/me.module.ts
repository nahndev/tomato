import { Module } from '@nestjs/common';
import { AccountsModule } from '../accounts/accounts.module';
import { LoginAttemptsModule } from '../login-attempts/login-attempts.module';
import { OauthPayloadsModule } from '../oauth-payloads/oauth-payloads.module';
import { MeController } from './me.controller';
import { MeService } from './me.service';

@Module({
  imports: [AccountsModule, LoginAttemptsModule, OauthPayloadsModule],
  controllers: [MeController],
  providers: [MeService],
})
export class MeModule {}
