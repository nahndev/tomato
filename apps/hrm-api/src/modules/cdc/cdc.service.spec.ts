import { describe, expect, it, vi } from 'vitest';
import type { DepartmentsService } from '../departments/departments.service';
import { CdcOperation } from './cdc.constants';
import { CdcService } from './cdc.service';

const ID = 'b1d2c3e4-0a1b-4c2d-8e3f-1a2b3c4d5e6f';

function setup() {
  const departmentsService = { sync: vi.fn(async () => undefined), markDeleted: vi.fn(async () => undefined) };
  return { departmentsService, service: new CdcService(departmentsService as unknown as DepartmentsService) };
}

describe('CdcService', () => {
  it.each([CdcOperation.CREATE, CdcOperation.READ, CdcOperation.UPDATE])('syncs a department on op %s', async (op) => {
    const { service, departmentsService } = setup();

    await service.syncDepartment({ op, before: null, after: { id: ID, name: 'Sales', deleted_at: null } });

    expect(departmentsService.sync).toHaveBeenCalledWith({ id: ID, name: 'Sales', deletedAt: null });
  });

  it('syncs a soft delete', async () => {
    const { service, departmentsService } = setup();
    const deletedAt = new Date('2026-12-31T00:00:00.000Z');

    await service.syncDepartment({
      op: CdcOperation.UPDATE,
      after: { id: ID, name: 'Sales', deleted_at: deletedAt.getTime() },
    });

    expect(departmentsService.sync).toHaveBeenCalledWith({ id: ID, name: 'Sales', deletedAt });
  });

  it('keeps a removed department as deleted', async () => {
    const { service, departmentsService } = setup();

    await service.syncDepartment({ op: CdcOperation.DELETE, before: { id: ID, name: '' }, after: null });

    expect(departmentsService.markDeleted).toHaveBeenCalledWith(ID);
    expect(departmentsService.sync).not.toHaveBeenCalled();
  });

  it('ignores tombstones', async () => {
    const { service, departmentsService } = setup();

    await service.syncDepartment(null);

    expect(departmentsService.sync).not.toHaveBeenCalled();
    expect(departmentsService.markDeleted).not.toHaveBeenCalled();
  });
});
