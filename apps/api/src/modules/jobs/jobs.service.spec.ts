import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { DepartmentsService } from '../departments/departments.service';
import type { JobsRepository } from './jobs.repository';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  const repository = { count: vi.fn(), create: vi.fn() };
  const departments = { getActive: vi.fn() };
  const service = new JobsService(
    repository as unknown as JobsRepository,
    departments as unknown as DepartmentsService,
  );

  it('requires every job to be in the department', async () => {
    repository.count.mockResolvedValue(1);
    await expect(service.assertAllExist('sales', ['a'])).resolves.toBeUndefined();
    await expect(service.assertAllExist('sales', ['a', 'b'])).rejects.toBeInstanceOf(NotFoundException);
  });

  it('adds no job to a deleted department', async () => {
    departments.getActive.mockRejectedValue(new NotFoundException());
    await expect(service.create('sales', { name: 'Nurse' })).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });
});
