import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Todo } from '../../generated/prisma/client';
import type { DepartmentsService } from '../departments/departments.service';
import type { TodoRange, TodosRepository } from './todos.repository';
import { TodosService } from './todos.service';

const DEPARTMENT_ID = 'b1d2c3e4-0a1b-4c2d-8e3f-1a2b3c4d5e6f';
const OTHER_DEPARTMENT_ID = 'c2e3d4f5-1b2c-4d3e-9f40-2b3c4d5e6f70';
const MISSING_ID = 'a4c8e6b0-91d2-4a3f-b5e7-6f0d1c2b3a49';

class FakeRepository {
  readonly store = new Map<string, Todo>();
  lastRange: TodoRange | undefined;

  async findMany(departmentId: string, range: TodoRange) {
    this.lastRange = range;
    return [...this.store.values()].filter((entity) => entity.departmentId === departmentId);
  }
  async create(departmentId: string, data: { title: string; startAt: Date | null }) {
    const now = new Date();
    const entity: Todo = {
      id: crypto.randomUUID(),
      departmentId,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
      ...data,
    };
    this.store.set(entity.id, entity);
    return entity;
  }
  async update(departmentId: string, id: string, data: { completedAt: Date | null }) {
    const current = this.store.get(id);
    if (current?.departmentId !== departmentId) return null;
    const next = { ...current, ...data };
    this.store.set(id, next);
    return next;
  }
  async delete(departmentId: string, id: string) {
    return this.store.get(id)?.departmentId === departmentId ? this.store.delete(id) : false;
  }
}

class FakeDepartmentsService {
  async get(id: string) {
    if (id === MISSING_ID) throw new NotFoundException();
  }
}

describe('TodosService', () => {
  let repository: FakeRepository;
  let service: TodosService;

  beforeEach(() => {
    repository = new FakeRepository();
    service = new TodosService(
      repository as unknown as TodosRepository,
      new FakeDepartmentsService() as unknown as DepartmentsService,
    );
  });

  it('creates and lists todos of a department only', async () => {
    const created = await service.create(DEPARTMENT_ID, {
      title: 'Send report',
      startAt: '2026-12-08T09:30:00.000Z',
    });
    expect(created).toMatchObject({ title: 'Send report', startAt: new Date('2026-12-08T09:30:00.000Z') });
    expect(await service.list(DEPARTMENT_ID, {})).toHaveLength(1);
    expect(await service.list(OTHER_DEPARTMENT_ID, {})).toHaveLength(0);
  });

  it('creates a todo without start time', async () => {
    expect((await service.create(DEPARTMENT_ID, { title: 'Write notes' })).startAt).toBeNull();
  });

  it('passes the range to the repository', async () => {
    await service.list(DEPARTMENT_ID, { from: '2026-12-07T00:00:00.000Z', to: '2026-12-14T00:00:00.000Z' });
    expect(repository.lastRange).toEqual({
      from: new Date('2026-12-07T00:00:00.000Z'),
      to: new Date('2026-12-14T00:00:00.000Z'),
    });
  });

  it('rejects a range whose end is not after its start', async () => {
    await expect(
      service.list(DEPARTMENT_ID, { from: '2026-12-14T00:00:00.000Z', to: '2026-12-07T00:00:00.000Z' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an unknown department', async () => {
    await expect(service.list(MISSING_ID, {})).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.create(MISSING_ID, { title: 'Send report' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('completes and reopens a todo', async () => {
    const created = await service.create(DEPARTMENT_ID, { title: 'Send report' });
    expect((await service.update(DEPARTMENT_ID, created.id, { isCompleted: true })).completedAt).toBeInstanceOf(Date);
    expect((await service.update(DEPARTMENT_ID, created.id, { isCompleted: false })).completedAt).toBeNull();
    await expect(service.update(OTHER_DEPARTMENT_ID, created.id, { isCompleted: true })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('removes a todo', async () => {
    const created = await service.create(DEPARTMENT_ID, { title: 'Send report' });
    await service.remove(DEPARTMENT_ID, created.id);
    await expect(service.remove(DEPARTMENT_ID, created.id)).rejects.toBeInstanceOf(NotFoundException);
  });
});
