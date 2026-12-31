import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { DEPARTMENTS_TOPIC } from './cdc.constants';
import { CdcService } from './cdc.service';

@Controller()
export class CdcController {
  constructor(private readonly cdcService: CdcService) {}

  @EventPattern(DEPARTMENTS_TOPIC)
  syncDepartment(@Payload() payload: unknown) {
    return this.cdcService.syncDepartment(payload);
  }
}
