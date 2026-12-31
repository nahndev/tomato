import { Module } from '@nestjs/common';
import { AccountsModule } from '../accounts/accounts.module';
import { ClientsModule } from '../clients/clients.module';
import { OauthPayloadsModule } from '../oauth-payloads/oauth-payloads.module';
import { OauthProviderService } from './oauth-provider.service';

@Module({
  imports: [AccountsModule, ClientsModule, OauthPayloadsModule],
  providers: [OauthProviderService],
  exports: [OauthProviderService],
})
export class OauthModule {}
