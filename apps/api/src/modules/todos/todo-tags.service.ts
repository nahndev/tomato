import { Injectable, NotFoundException } from '@nestjs/common';
import type { TodoTag } from '../../generated/prisma/client';
import { DepartmentsService } from '../departments/departments.service';
import type { CreateTodoTagDto } from './dto/create-todo-tag.dto';
import type { UpdateTodoTagDto } from './dto/update-todo-tag.dto';
import { TodoTagsRepository } from './todo-tags.repository';

@Injectable()
export class TodoTagsService {
  constructor(
    private readonly repository: TodoTagsRepository,
    private readonly departmentsService: DepartmentsService,
  ) {}

  async list(departmentId: string): Promise<TodoTag[]> {
    await this.departmentsService.get(departmentId);
    return this.repository.findMany(departmentId);
  }

  async create(departmentId: string, dto: CreateTodoTagDto): Promise<TodoTag> {
    await this.departmentsService.get(departmentId);
    return this.repository.create(departmentId, { name: dto.name, color: dto.color });
  }

  async update(departmentId: string, id: string, dto: UpdateTodoTagDto): Promise<TodoTag> {
    const entity = await this.repository.update(departmentId, id, { name: dto.name, color: dto.color });
    if (!entity) throw new NotFoundException();
    return entity;
  }
}
