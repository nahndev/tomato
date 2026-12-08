import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ErrorCode } from '@tomato/constants';
import type { PaginatedResponse } from '../../common';
import type { Todo } from '../../generated/prisma/client';
import type { SessionUser } from '../auth/auth.types';
import { DepartmentsService } from '../departments/departments.service';
import type { CreateTodoDto } from './dto/create-todo.dto';
import type { ListTodoHistoryQueryDto } from './dto/list-todo-history-query.dto';
import type { ListTodosQueryDto } from './dto/list-todos-query.dto';
import type { UpdateTodoDto } from './dto/update-todo.dto';
import { type TodoUpdate, TodosRepository } from './todos.repository';

@Injectable()
export class TodosService {
  constructor(
    private readonly repository: TodosRepository,
    private readonly departmentsService: DepartmentsService,
  ) {}

  async list(departmentId: string, query: ListTodosQueryDto): Promise<Todo[]> {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    if (from && to && to <= from) throw new BadRequestException({ details: { to: [ErrorCode.VALIDATION_FAILED] } });
    await this.departmentsService.get(departmentId);
    return this.repository.findMany(departmentId, { from, to }, { ownerId: query.ownerId });
  }

  async history(
    departmentId: string,
    { before, page, pageSize, ownerId }: ListTodoHistoryQueryDto,
  ): Promise<PaginatedResponse<Todo>> {
    await this.departmentsService.get(departmentId);
    const { items, total } = await this.repository.findCompletedBefore(
      departmentId,
      new Date(before),
      (page - 1) * pageSize,
      pageSize,
      { ownerId },
    );
    return { items, total, page, pageSize };
  }

  // The todo belongs to the user creating it, who must be a member of the department.
  async create(departmentId: string, user: SessionUser, dto: CreateTodoDto): Promise<Todo> {
    await this.departmentsService.get(departmentId);
    if (user.departmentId !== departmentId) throw new ForbiddenException();
    return this.repository.create(departmentId, {
      ownerId: user.userId,
      raw: dto.raw,
      title: dto.title,
      deadlineAt: dto.deadlineAt ? new Date(dto.deadlineAt) : null,
    });
  }

  async update(departmentId: string, id: string, dto: UpdateTodoDto): Promise<Todo> {
    const data: TodoUpdate = { raw: dto.raw, title: dto.title };
    if (dto.deadlineAt !== undefined) data.deadlineAt = dto.deadlineAt ? new Date(dto.deadlineAt) : null;
    if (dto.isCompleted !== undefined) data.completedAt = dto.isCompleted ? new Date() : null;

    const isEditing = dto.raw !== undefined || dto.title !== undefined || dto.deadlineAt !== undefined;
    if (isEditing) {
      const current = await this.repository.findById(departmentId, id);
      if (!current) throw new NotFoundException();
      const staysCompleted = current.completedAt !== null && dto.isCompleted !== false;
      if (staysCompleted) throw new ConflictException();
    }

    const entity = await this.repository.update(departmentId, id, data);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async remove(departmentId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(departmentId, id))) throw new NotFoundException();
  }
}
