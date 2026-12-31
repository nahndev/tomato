import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { DepartmentsRepository } from './departments.repository';
import { DepartmentsService } from './departments.service';

describe('DepartmentsService', () => {
  const repository = { findById: vi.fn() };
  const service = new DepartmentsService(repository as unknown as DepartmentsRepository);

  it('still reads a deleted department, but not as an active one', async () => {
    const deleted = { id: 'sales', deletedAt: new Date() };
    repository.findById.mockResolvedValue(deleted);
    expect(await service.get('sales')).toBe(deleted);
    await expect(service.getActive('sales')).rejects.toBeInstanceOf(NotFoundException);
  });
});
