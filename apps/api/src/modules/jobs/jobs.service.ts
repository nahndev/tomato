import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListQueryDto, PaginatedResponse } from '../../common';
import type { Job } from '../../generated/prisma/client';
import { DepartmentsService } from '../departments/departments.service';
import { JobsRepository } from './jobs.repository';
import type { CreateJobDto } from './dto/create-job.dto';
import type { UpdateJobDto } from './dto/update-job.dto';

@Injectable()
export class JobsService {
  constructor(
    private readonly repository: JobsRepository,
    private readonly departmentsService: DepartmentsService,
  ) {}

  async list(
    departmentId: string,
    { search, page, pageSize }: ListQueryDto,
  ): Promise<PaginatedResponse<Job>> {
    await this.departmentsService.get(departmentId);
    const { items, total } = await this.repository.findMany(departmentId, search, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(departmentId: string, id: string): Promise<Job> {
    const entity = await this.repository.findById(departmentId, id);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  /** Every id must be a job of the department. */
  async assertAllExist(departmentId: string, ids: string[]): Promise<void> {
    if ((await this.repository.count(departmentId, ids)) !== ids.length) throw new NotFoundException();
  }

  async create(departmentId: string, { name }: CreateJobDto): Promise<Job> {
    await this.departmentsService.getActive(departmentId);
    return this.repository.create(departmentId, { name });
  }

  async update(departmentId: string, id: string, { name }: UpdateJobDto): Promise<Job> {
    const entity = await this.repository.update(departmentId, id, { name });
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async remove(departmentId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(departmentId, id))) throw new NotFoundException();
  }
}
