import { Module } from '@nestjs/common';
import { CertificationTypesModule } from '../certification-types/certification-types.module';
import { DepartmentsModule } from '../departments/departments.module';
import { UsersModule } from '../users/users.module';
import { CertificationsRepository } from './certifications.repository';
import { CertificationsService } from './certifications.service';
import { DepartmentCertificationsController } from './department-certifications.controller';
import { UserCertificationsController } from './user-certifications.controller';

@Module({
  imports: [DepartmentsModule, UsersModule, CertificationTypesModule],
  controllers: [DepartmentCertificationsController, UserCertificationsController],
  providers: [CertificationsService, CertificationsRepository],
})
export class CertificationsModule {}
