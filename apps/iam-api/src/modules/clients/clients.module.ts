import { Module } from '@nestjs/common';
import { OauthPayloadsModule } from '../oauth-payloads/oauth-payloads.module';
import { ClientsController } from './clients.controller';
import { ClientsRepository } from './clients.repository';
import { ClientsService } from './clients.service';

@Module({
  imports: [OauthPayloadsModule],
  controllers: [ClientsController],
  providers: [ClientsRepository, ClientsService],
  exports: [ClientsRepository],
})
export class ClientsModule {}
