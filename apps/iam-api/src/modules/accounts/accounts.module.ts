import { Module } from '@nestjs/common';
import { OauthPayloadsModule } from '../oauth-payloads/oauth-payloads.module';
import { AccountsController } from './accounts.controller';
import { AccountsRepository } from './accounts.repository';
import { AccountsService } from './accounts.service';
import { PasswordLinksController } from './password-links.controller';

@Module({
  imports: [OauthPayloadsModule],
  controllers: [AccountsController, PasswordLinksController],
  providers: [AccountsRepository, AccountsService],
  exports: [AccountsService],
})
export class AccountsModule {}
