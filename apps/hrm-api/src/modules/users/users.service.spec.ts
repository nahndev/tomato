import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createValidationPipe } from '../../common';
import type { DepartmentsService } from '../departments/departments.service';
import { UpdateUserDto } from './dto/update-user.dto';
import type { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

const INPUT = { name: 'Ada', email: 'ada@tomato.dev' };
const repository = { create: vi.fn(), update: vi.fn(), delete: vi.fn() };
const departments = { get: vi.fn() };

describe('UsersService', () => {
  const service = new UsersService(
    repository as unknown as UsersRepository,
    departments as unknown as DepartmentsService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('creates a user in a synced department', async () => {
    departments.get.mockResolvedValue({ id: 'sales', deletedAt: null });
    repository.create.mockResolvedValue({ id: 'user-1' });
    expect(await service.create('sales', INPUT)).toEqual({ id: 'user-1' });
    expect(repository.create).toHaveBeenCalledWith('sales', expect.objectContaining(INPUT));
  });

  it('creates no user in an unknown or deleted department', async () => {
    departments.get.mockRejectedValueOnce(new NotFoundException());
    await expect(service.create('unknown', INPUT)).rejects.toBeInstanceOf(NotFoundException);
    departments.get.mockResolvedValueOnce({ id: 'sales', deletedAt: new Date() });
    await expect(service.create('sales', INPUT)).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('reports a user missing from the department', async () => {
    repository.update.mockResolvedValue(null);
    repository.delete.mockResolvedValue(false);
    await expect(service.update('sales', 'user-1', {})).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove('sales', 'user-1')).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('UpdateUserDto', () => {
  const transform = (value: unknown) => createValidationPipe().transform(value, { type: 'body', metatype: UpdateUserDto });

  it('clears the optional fields only', async () => {
    expect(await transform({ tel: null, eid: null })).toEqual({ tel: null, eid: null });
    await expect(transform({ name: null })).rejects.toBeInstanceOf(BadRequestException);
    await expect(transform({ email: null })).rejects.toBeInstanceOf(BadRequestException);
  });
});
