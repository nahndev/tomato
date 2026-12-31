import { Injectable } from '@nestjs/common';
import { DepartmentsService } from '../departments/departments.service';
import { CdcOperation } from './cdc.constants';
import { departmentEventSchema } from './cdc.types';

@Injectable()
export class CdcService {
  constructor(private readonly departmentsService: DepartmentsService) {}

  async syncDepartment(payload: unknown): Promise<void> {
    if (!payload) return;
    const event = departmentEventSchema.parse(payload);
    if (event.op === CdcOperation.DELETE) return this.departmentsService.markDeleted(event.before.id);
    const { id, name, deleted_at: deletedAt } = event.after;
    await this.departmentsService.sync({ id, name, deletedAt });
  }
}
