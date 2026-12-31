import { Module } from '@nestjs/common';
import { OauthPayloadsRepository } from './oauth-payloads.repository';

@Module({
  providers: [OauthPayloadsRepository],
  exports: [OauthPayloadsRepository],
})
export class OauthPayloadsModule {}
