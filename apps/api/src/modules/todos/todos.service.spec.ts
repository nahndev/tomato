import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Todo } from '../../generated/prisma/client';
import type { DepartmentsService } from '../departments/departments.service';
import type { TodoFilter, TodoRange, TodoUpdate, TodosRepository } from './todos.repository';
import { TodosService } from './todos.service';

const DEPARTMENT_ID = 'b1d2c3e4-0a1b-4c2d-8e3f-1a2b3c4d5e6f';
const OTHER_DEPARTMENT_ID = 'c2e3d4f5-1b2c-4d3e-9f40-2b3c4d5e6f70';
const MISSING_ID = 'a4c8e6b0-91d2-4a3f-b5e7-6f0d1c2b3a49';
const USER = { userId: 'd3f4e5a6-2c3d-4e4f-a051-3c4d5e6f7081', departmentId: DEPARTMENT_ID, sessionId: 'session' };
const OTHER_USER = { userId: 'e4a5f6b7-3d4e-4f50-b162-4d5e6f708192', departmentId: DEPARTMENT_ID, sessionId: 'session' };

const ofOwner = (entity: Todo, { ownerId }: TodoFilter) => !ownerId || entity.ownerId === ownerId;

class FakeRepository {
  readonly store = new Map<string, Todo>();
  lastRange: TodoRange | undefined;

  async findMany(departmentId: string, range: TodoRange, filter: TodoFilter = {}) {
    this.lastRange = range;
    return [...this.store.values()].filter((entity) => entity.departmentId === departmentId && ofOwner(entity, filter));
  }
  async findCompletedBefore(departmentId: string, before: Date, skip: number, take: number, filter: TodoFilter = {}) {
    const completed = [...this.store.values()]
      .filter(
        (entity) =>
          entity.departmentId === departmentId &&
          ofOwner(entity, filter) &&
          entity.completedAt &&
          entity.completedAt < before,
      )
      .sort((a, b) => (b.completedAt as Date).getTime() - (a.completedAt as Date).getTime());
    return { items: completed.slice(skip, skip + take), total: completed.length };
  }
  async findById(departmentId: string, id: string) {
    const entity = this.store.get(id);
    return entity?.departmentId === departmentId ? entity : null;
  }
  async create(departmentId: string, data: { ownerId: string; raw: string; title: string; deadlineAt: Date | null }) {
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
  async update(departmentId: string, id: string, data: TodoUpdate) {
    const current = await this.findById(departmentId, id);
    if (!current) return null;
    const next = { ...current, ...Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined)) };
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
    const created = await service.create(DEPARTMENT_ID, USER, {
      raw: 'Send report today 9:30',
      title: 'Send report',
      deadlineAt: '2026-12-08T09:30:00.000Z',
    });
    expect(created).toMatchObject({ title: 'Send report', deadlineAt: new Date('2026-12-08T09:30:00.000Z') });
    expect(await service.list(DEPARTMENT_ID, {})).toHaveLength(1);
    expect(await service.list(OTHER_DEPARTMENT_ID, {})).toHaveLength(0);
  });

  it('gives the todo to its creator and lists one user only on demand', async () => {
    const mine = await service.create(DEPARTMENT_ID, USER, { raw: 'Mine', title: 'Mine' });
    await service.create(DEPARTMENT_ID, OTHER_USER, { raw: 'Theirs', title: 'Theirs' });
    expect(mine.ownerId).toBe(USER.userId);
    expect(await service.list(DEPARTMENT_ID, {})).toHaveLength(2);
    expect((await service.list(DEPARTMENT_ID, { ownerId: USER.userId })).map((todo) => todo.title)).toEqual(['Mine']);
  });

  it('rejects creating a todo in another department than the user', async () => {
    await expect(
      service.create(OTHER_DEPARTMENT_ID, USER, { raw: 'Send report', title: 'Send report' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('creates a todo without deadline', async () => {
    expect((await service.create(DEPARTMENT_ID, USER, { raw: 'Write notes', title: 'Write notes' })).deadlineAt).toBeNull();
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
    await expect(service.create(MISSING_ID, USER, { raw: 'Send report', title: 'Send report' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('completes and reopens a todo', async () => {
    const created = await service.create(DEPARTMENT_ID, USER, { raw: 'Send report', title: 'Send report' });
    expect((await service.update(DEPARTMENT_ID, created.id, { isCompleted: true })).completedAt).toBeInstanceOf(Date);
    expect((await service.update(DEPARTMENT_ID, created.id, { isCompleted: false })).completedAt).toBeNull();
    await expect(service.update(OTHER_DEPARTMENT_ID, created.id, { isCompleted: true })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('edits the raw line, title and deadline of an open todo', async () => {
    const created = await service.create(DEPARTMENT_ID, USER, {
      raw: 'Send report 9:30',
      title: 'Send report',
      deadlineAt: '2026-12-08T09:30:00.000Z',
    });
    const edited = await service.update(DEPARTMENT_ID, created.id, {
      raw: 'Send invoice',
      title: 'Send invoice',
      deadlineAt: null,
    });
    expect(edited).toMatchObject({ raw: 'Send invoice', title: 'Send invoice', deadlineAt: null, completedAt: null });
  });

  it('keeps the deadline when it is not sent', async () => {
    const deadlineAt = '2026-12-08T09:30:00.000Z';
    const created = await service.create(DEPARTMENT_ID, USER, { raw: 'Send report 9:30', title: 'Send report', deadlineAt });
    expect((await service.update(DEPARTMENT_ID, created.id, { title: 'Send it' })).deadlineAt).toEqual(new Date(deadlineAt));
  });

  it('rejects editing a completed todo unless it is reopened', async () => {
    const created = await service.create(DEPARTMENT_ID, USER, { raw: 'Send report', title: 'Send report' });
    await service.update(DEPARTMENT_ID, created.id, { isCompleted: true });
    await expect(service.update(DEPARTMENT_ID, created.id, { title: 'Send it' })).rejects.toBeInstanceOf(
      ConflictException,
    );
    const reopened = await service.update(DEPARTMENT_ID, created.id, { title: 'Send it', isCompleted: false });
    expect(reopened).toMatchObject({ title: 'Send it', completedAt: null });
    await expect(service.update(DEPARTMENT_ID, MISSING_ID, { title: 'X' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('pages the todos completed before a time, latest first', async () => {
    const complete = async (title: string, completedAt: string, user = USER) => {
      const created = await service.create(DEPARTMENT_ID, user, { raw: title, title });
      repository.store.set(created.id, { ...created, completedAt: new Date(completedAt) });
    };
    await complete('Monday', '2026-12-07T10:00:00.000Z');
    await complete('Sunday', '2026-12-06T10:00:00.000Z');
    await complete('Today', '2026-12-08T10:00:00.000Z');
    await service.create(DEPARTMENT_ID, USER, { raw: 'Open', title: 'Open' });

    await complete('Yesterday', '2026-12-07T09:00:00.000Z', OTHER_USER);
    expect((await service.history(DEPARTMENT_ID, { before: '2026-12-08T00:00:00.000Z', page: 1, pageSize: 20 })).total).toBe(3);

    const query = { before: '2026-12-08T00:00:00.000Z', pageSize: 1, ownerId: USER.userId };
    const first = await service.history(DEPARTMENT_ID, { ...query, page: 1 });
    expect(first).toMatchObject({ total: 2, page: 1, pageSize: 1 });
    expect(first.items.map((todo) => todo.title)).toEqual(['Monday']);
    expect((await service.history(DEPARTMENT_ID, { ...query, page: 2 })).items.map((todo) => todo.title)).toEqual([
      'Sunday',
    ]);
    await expect(service.history(MISSING_ID, { ...query, page: 1 })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('removes a todo', async () => {
    const created = await service.create(DEPARTMENT_ID, USER, { raw: 'Send report', title: 'Send report' });
    await service.remove(DEPARTMENT_ID, created.id);
    await expect(service.remove(DEPARTMENT_ID, created.id)).rejects.toBeInstanceOf(NotFoundException);
  });
});
