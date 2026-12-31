import { Module } from '@nestjs/common';
import { DepartmentsModule } from '../departments/departments.module';
import { CdcController } from './cdc.controller';
import { CdcService } from './cdc.service';

@Module({
  imports: [DepartmentsModule],
  controllers: [CdcController],
  providers: [CdcService],
})
export class CdcModule {}
