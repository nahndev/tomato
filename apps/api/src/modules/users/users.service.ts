import { BadRequestException, Injectable, NotFoundException, PayloadTooLargeException } from '@nestjs/common';
import type { PaginatedResponse } from '../../common';
import { StorageFileClient, detectImageType } from '../../common';
import { DepartmentsService } from '../departments/departments.service';
import { JobsService } from '../jobs/jobs.service';
import type { CreateUserDto } from './dto/create-user.dto';
import type { ListAllUsersQueryDto } from './dto/list-all-users-query.dto';
import type { ListUsersQueryDto } from './dto/list-users-query.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import { AVATAR_MAX_SIZE } from './users.constants';
import { UsersRepository } from './users.repository';
import type { UserSetting, UserWithRelations } from './users.types';

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly departmentsService: DepartmentsService,
    private readonly storageFiles: StorageFileClient,
    private readonly jobsService: JobsService,
  ) {}

  async list(departmentId: string, { page, pageSize, roleId }: ListUsersQueryDto): Promise<PaginatedResponse<UserWithRelations>> {
    await this.departmentsService.get(departmentId);
    const { items, total } = await this.repository.findMany({ departmentId, roleId }, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async listAll({ page, pageSize, departmentId }: ListAllUsersQueryDto): Promise<PaginatedResponse<UserWithRelations>> {
    const { items, total } = await this.repository.findMany({ departmentId }, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(departmentId: string, id: string): Promise<UserWithRelations> {
    const entity = await this.repository.findById(departmentId, id);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  /** The email only links an account on its first login, so editing it later never changes who can log in. */
  async findByAccount(accountId: string, email: string): Promise<UserWithRelations | null> {
    const linked = await this.repository.findByAccountId(accountId);
    if (linked) return linked;
    await this.repository.linkAccount(email, accountId);
    return this.repository.findByAccountId(accountId);
  }

  async create(departmentId: string, dto: CreateUserDto): Promise<UserWithRelations> {
    await this.departmentsService.get(departmentId);
    return this.repository.create(departmentId, { name: dto.name, email: dto.email });
  }

  async update(departmentId: string, id: string, dto: UpdateUserDto): Promise<UserWithRelations> {
    if (dto.roleIds?.length) {
      const count = await this.repository.countRoles(departmentId, dto.roleIds);
      if (count !== dto.roleIds.length) throw new NotFoundException();
    }
    if (dto.jobIds?.length) await this.jobsService.assertAllExist(departmentId, dto.jobIds);
    const entity = await this.repository.update(departmentId, id, {
      eid: dto.eid,
      name: dto.name,
      familyName: dto.familyName,
      email: dto.email,
      tel: dto.tel,
      addresses: dto.addresses?.map(({ street, city, postalCode, country }) => ({
        street,
        city,
        postalCode: postalCode ?? null,
        country,
      })),
      roleIds: dto.roleIds,
      jobIds: dto.jobIds,
    });
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async saveSetting(departmentId: string, id: string, setting: UserSetting): Promise<UserWithRelations> {
    const entity = await this.repository.update(departmentId, id, { setting });
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async remove(departmentId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(departmentId, id))) throw new NotFoundException();
  }

  async uploadAvatar(departmentId: string, id: string, fileId: string): Promise<UserWithRelations> {
    if (!(await this.repository.findById(departmentId, id))) throw new NotFoundException();
    const content = await this.storageFiles.fetchContent(fileId);
    if (!content) throw new NotFoundException();
    if (content.length > AVATAR_MAX_SIZE) throw new PayloadTooLargeException();
    if (!detectImageType(content)) throw new BadRequestException();

    const entity = await this.repository.update(departmentId, id, { avatarFileId: fileId });
    if (!entity) throw new NotFoundException();
    return entity;
  }
}
