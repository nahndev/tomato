import { Module } from '@nestjs/common';
import { AppConfigModule } from '@tomato/config';
import { KafkaModule, PrismaModule } from './common';
import { envSchema } from './config.schema';
import { AuthModule } from './modules/auth/auth.module';
import { CdcModule } from './modules/cdc/cdc.module';
import { CertificationTypesModule } from './modules/certification-types/certification-types.module';
import { CertificationsModule } from './modules/certifications/certifications.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { HealthModule } from './modules/health/health.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    AppConfigModule.forRoot(envSchema),
    PrismaModule,
    KafkaModule,
    HealthModule,
    AuthModule,
    DepartmentsModule,
    JobsModule,
    UsersModule,
    CertificationTypesModule,
    CertificationsModule,
    CdcModule,
  ],
})
export class AppModule {}
