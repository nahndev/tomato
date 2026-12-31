import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CertificationTypesService } from '../certification-types/certification-types.service';
import type { DepartmentsService } from '../departments/departments.service';
import type { UsersService } from '../users/users.service';
import { CertificationStatus } from './certifications.constants';
import type { CertificationsRepository } from './certifications.repository';
import { CertificationsService } from './certifications.service';

const OWNER = { departmentId: 'sales', userId: 'ada' };
const EMAIL = 'hr@tomato.dev';
const SESSION = { userId: 'hr', departmentId: 'people', sessionId: 'session' };
const INPUT = { typeId: 'first-aid', issuedOn: '2026-12-31' };

const repository = { findById: vi.fn(), create: vi.fn(), updateFrom: vi.fn(), deleteDraft: vi.fn() };
const departments = { getActive: vi.fn() };
const users = { get: vi.fn() };
const types = { get: vi.fn() };

describe('CertificationsService', () => {
  const service = new CertificationsService(
    repository as unknown as CertificationsRepository,
    departments as unknown as DepartmentsService,
    users as unknown as UsersService,
    types as unknown as CertificationTypesService,
  );
  let stored: Record<string, unknown>;

  beforeEach(() => {
    vi.resetAllMocks();
    users.get.mockResolvedValue({ email: EMAIL });
    vi.useFakeTimers({ now: new Date('2026-12-31T23:00:00Z') });
    stored = { status: CertificationStatus.DRAFT, revokedAt: null, issuedOn: new Date('2026-01-01'), expiresOn: null };
    repository.findById.mockImplementation(async () => stored);
    repository.create.mockImplementation(async (_userId, data) => ({ ...stored, ...data }));
    repository.updateFrom.mockImplementation(async (_owner, _id, from, data) => {
      if (stored.status !== from.status || stored.revokedAt !== from.revokedAt) return false;
      stored = { ...stored, ...data };
      return true;
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const changes = {
    submit: () => service.submit(OWNER, 'id', SESSION),
    approve: () => service.approve(OWNER, 'id', SESSION),
    reject: () => service.reject(OWNER, 'id', SESSION, 'Unreadable'),
    reopen: () => service.reopen(OWNER, 'id'),
    revoke: () => service.revoke(OWNER, 'id', SESSION, 'Fraud'),
    update: () => service.update(OWNER, 'id', { number: '1' }),
  };
  const allowed: Record<string, Partial<Record<keyof typeof changes, string>>> = {
    draft: { submit: 'pending', update: 'draft' },
    pending: { approve: 'approved', reject: 'rejected' },
    rejected: { reopen: 'draft' },
    approved: { revoke: 'approved' },
    revoked: {},
  };
  const cases = Object.keys(allowed).flatMap((from) =>
    (Object.keys(changes) as (keyof typeof changes)[]).map((change) => [from, change, allowed[from]?.[change]] as const),
  );

  it.each(cases)('from %s, %s gives %s', async (from, change, to) => {
    const isRevoked = from === 'revoked';
    stored = { ...stored, status: isRevoked ? 'approved' : from, revokedAt: isRevoked ? new Date() : null };
    if (to) expect((await changes[change]()).status).toBe(to);
    else await expect(changes[change]()).rejects.toBeInstanceOf(ConflictException);
  });

  it('keeps the review of a reopened draft until it is submitted again', async () => {
    stored.status = CertificationStatus.PENDING;
    await changes.reject();
    expect(await changes.reopen()).toMatchObject({ rejectReason: 'Unreadable', reviewedBy: EMAIL });
    expect(await changes.submit()).toMatchObject({ rejectReason: null, reviewedBy: null, submittedBy: EMAIL });
  });

  it('deletes a draft only', async () => {
    repository.deleteDraft.mockResolvedValueOnce(true).mockResolvedValue(false);
    await expect(service.remove(OWNER, 'id')).resolves.toBeUndefined();
    await expect(service.remove(OWNER, 'id')).rejects.toBeInstanceOf(ConflictException);
    repository.findById.mockResolvedValue(null);
    await expect(service.remove(OWNER, 'id')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('checks the dates, also against the stored ones', async () => {
    await expect(service.create(OWNER, INPUT)).resolves.toBeDefined();
    await expect(service.create(OWNER, { ...INPUT, issuedOn: '2027-01-01' })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.create(OWNER, { ...INPUT, expiresOn: '2026-12-31' })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.update(OWNER, 'id', { expiresOn: '2025-12-31' })).rejects.toBeInstanceOf(BadRequestException);
  });

  it.each([departments.getActive, users.get, types.get])('creates nothing without its parents', async (parent) => {
    parent.mockRejectedValue(new NotFoundException());
    await expect(service.create(OWNER, INPUT)).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.create).not.toHaveBeenCalled();
  });
});
