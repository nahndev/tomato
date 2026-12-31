import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListQueryDto, PaginatedResponse } from '../../common';
import type { CertificationType } from '../../generated/prisma/client';
import { DepartmentsService } from '../departments/departments.service';
import { CertificationTypesRepository } from './certification-types.repository';
import type { CreateCertificationTypeDto } from './dto/create-certification-type.dto';
import type { UpdateCertificationTypeDto } from './dto/update-certification-type.dto';

@Injectable()
export class CertificationTypesService {
  constructor(
    private readonly repository: CertificationTypesRepository,
    private readonly departmentsService: DepartmentsService,
  ) {}

  async list(
    departmentId: string,
    { search, page, pageSize }: ListQueryDto,
  ): Promise<PaginatedResponse<CertificationType>> {
    await this.departmentsService.get(departmentId);
    const { items, total } = await this.repository.findMany(departmentId, search, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(departmentId: string, id: string): Promise<CertificationType> {
    const entity = await this.repository.findById(departmentId, id);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async create(departmentId: string, { name, expiringSoonDays }: CreateCertificationTypeDto): Promise<CertificationType> {
    await this.departmentsService.getActive(departmentId);
    return this.repository.create(departmentId, { name, expiringSoonDays });
  }

  async update(departmentId: string, id: string, { name, expiringSoonDays }: UpdateCertificationTypeDto): Promise<CertificationType> {
    const entity = await this.repository.update(departmentId, id, { name, expiringSoonDays });
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async remove(departmentId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(departmentId, id))) throw new NotFoundException();
  }
}
