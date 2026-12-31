import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createValidationPipe } from '../../common';
import type { DepartmentsService } from '../departments/departments.service';
import { UpdateUserDto } from './dto/update-user.dto';
import type { JobsService } from '../jobs/jobs.service';
import type { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

const PROFILE = { name: 'Ada', email: 'ada@tomato.dev' };
const INPUT = { ...PROFILE, jobIds: ['job-1'] };
const repository = { create: vi.fn(), update: vi.fn(), delete: vi.fn() };
const departments = { getActive: vi.fn() };
const jobs = { assertAllExist: vi.fn() };

describe('UsersService', () => {
  const service = new UsersService(
    repository as unknown as UsersRepository,
    departments as unknown as DepartmentsService,
    jobs as unknown as JobsService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('creates a user with their jobs in a synced department', async () => {
    repository.create.mockResolvedValue({ id: 'user-1' });
    expect(await service.create('sales', INPUT)).toEqual({ id: 'user-1' });
    expect(repository.create).toHaveBeenCalledWith('sales', expect.objectContaining(PROFILE), ['job-1']);
  });

  it('creates no user in an unknown or deleted department', async () => {
    departments.getActive.mockRejectedValue(new NotFoundException());
    await expect(service.create('unknown', INPUT)).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('refuses the jobs of another department', async () => {
    jobs.assertAllExist.mockRejectedValue(new NotFoundException());
    await expect(service.create('sales', INPUT)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update('sales', 'user-1', { jobIds: ['job-1'] })).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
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
    await expect(transform({ jobIds: null })).rejects.toBeInstanceOf(BadRequestException);
    await expect(transform({ jobIds: [] })).rejects.toBeInstanceOf(BadRequestException);
  });
});
