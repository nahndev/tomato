import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListQueryDto, PaginatedResponse } from '../../common';
import { DepartmentsService } from '../departments/departments.service';
import { JobsService } from '../jobs/jobs.service';
import type { IamIdentity } from '../sessions/sessions.types';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './users.repository';
import type { UserWithJobs } from './users.types';

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly departmentsService: DepartmentsService,
    private readonly jobsService: JobsService,
  ) {}

  async list(departmentId: string, { search, page, pageSize }: ListQueryDto): Promise<PaginatedResponse<UserWithJobs>> {
    await this.departmentsService.get(departmentId);
    const { items, total } = await this.repository.findMany(departmentId, search, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(departmentId: string, id: string): Promise<UserWithJobs> {
    const entity = await this.repository.findById(departmentId, id);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async create(departmentId: string, dto: CreateUserDto): Promise<UserWithJobs> {
    const { eid, name, familyName, email, tel, jobIds } = dto;
    await this.departmentsService.getActive(departmentId);
    await this.jobsService.assertAllExist(departmentId, jobIds);
    return this.repository.create(departmentId, { eid, name, familyName, email, tel }, jobIds);
  }

  async update(departmentId: string, id: string, dto: UpdateUserDto): Promise<UserWithJobs> {
    const { eid, name, familyName, email, tel, jobIds } = dto;
    if (jobIds) await this.jobsService.assertAllExist(departmentId, jobIds);
    const entity = await this.repository.update(departmentId, id, { eid, name, familyName, email, tel }, jobIds);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async remove(departmentId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(departmentId, id))) throw new NotFoundException();
  }

  /** Links the user with the email of the account, if there is one: an account needs no user to log in. */
  linkAccount({ accountId, email }: IamIdentity): Promise<void> {
    return this.repository.linkAccount(accountId, email);
  }
}
