import { Module } from '@nestjs/common';
import { AppConfigModule } from '@tomato/config';
import { PrismaModule } from './common';
import { envSchema } from './config.schema';
import { AccountsModule } from './modules/accounts/accounts.module';
import { AuthModule } from './modules/auth/auth.module';
import { CleanupModule } from './modules/cleanup/cleanup.module';
import { ClientsModule } from './modules/clients/clients.module';
import { HealthModule } from './modules/health/health.module';
import { MeModule } from './modules/me/me.module';

@Module({
  imports: [
    AppConfigModule.forRoot(envSchema),
    PrismaModule,
    AccountsModule,
    AuthModule,
    MeModule,
    ClientsModule,
    CleanupModule,
    HealthModule,
  ],
})
export class AppModule {}
