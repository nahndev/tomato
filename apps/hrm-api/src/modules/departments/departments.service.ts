import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListQueryDto, PaginatedResponse } from '../../common';
import type { Department } from '../../generated/prisma/client';
import { DepartmentsRepository } from './departments.repository';
import type { SyncedDepartment } from './departments.types';

@Injectable()
export class DepartmentsService {
  constructor(private readonly repository: DepartmentsRepository) {}

  async list({ search, page, pageSize }: ListQueryDto): Promise<PaginatedResponse<Department>> {
    const { items, total } = await this.repository.findMany(search, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(id: string): Promise<Department> {
    const entity = await this.repository.findById(id);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  /** For what a deleted department no longer accepts. */
  async getActive(id: string): Promise<Department> {
    const entity = await this.get(id);
    if (entity.deletedAt) throw new NotFoundException();
    return entity;
  }

  /** Idempotent: CDC events can be replayed. */
  sync(department: SyncedDepartment): Promise<void> {
    return this.repository.upsert(department);
  }

  /** Keeps the row, as its users stay. */
  markDeleted(id: string): Promise<void> {
    return this.repository.markDeleted(id);
  }
}
