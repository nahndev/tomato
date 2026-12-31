import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListQueryDto, PaginatedResponse } from '../../common';
import type { User } from '../../generated/prisma/client';
import { DepartmentsService } from '../departments/departments.service';
import type { IamIdentity } from '../sessions/sessions.types';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly departmentsService: DepartmentsService,
  ) {}

  async list(departmentId: string, { search, page, pageSize }: ListQueryDto): Promise<PaginatedResponse<User>> {
    await this.departmentsService.get(departmentId);
    const { items, total } = await this.repository.findMany(departmentId, search, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(departmentId: string, id: string): Promise<User> {
    const entity = await this.repository.findById(departmentId, id);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async create(departmentId: string, { eid, name, familyName, email, tel }: CreateUserDto): Promise<User> {
    const { deletedAt } = await this.departmentsService.get(departmentId);
    if (deletedAt) throw new NotFoundException();
    return this.repository.create(departmentId, { eid, name, familyName, email, tel });
  }

  async update(departmentId: string, id: string, dto: UpdateUserDto): Promise<User> {
    const { eid, name, familyName, email, tel } = dto;
    const entity = await this.repository.update(departmentId, id, { eid, name, familyName, email, tel });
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
