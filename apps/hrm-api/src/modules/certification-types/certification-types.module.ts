import { Module } from '@nestjs/common';
import { DepartmentsModule } from '../departments/departments.module';
import { CertificationTypesController } from './certification-types.controller';
import { CertificationTypesRepository } from './certification-types.repository';
import { CertificationTypesService } from './certification-types.service';

@Module({
  imports: [DepartmentsModule],
  controllers: [CertificationTypesController],
  providers: [CertificationTypesService, CertificationTypesRepository],
  exports: [CertificationTypesService],
})
export class CertificationTypesModule {}
