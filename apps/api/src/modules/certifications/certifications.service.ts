import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { PaginatedResponse, PaginationQueryDto } from '../../common';
import type { Prisma } from '../../generated/prisma/client';
import type { SessionUser } from '../auth/auth.types';
import { CertificationTypesService } from '../certification-types/certification-types.service';
import { DepartmentsService } from '../departments/departments.service';
import { UsersService } from '../users/users.service';
import { CertificationStatus } from './certifications.constants';
import { CertificationsRepository } from './certifications.repository';
import type { CertificationOwner, CertificationRecord, CertificationWithValidity } from './certifications.types';
import { getToday, getValidity } from './certifications.utils';
import type { CreateCertificationDto } from './dto/create-certification.dto';
import type { ListCertificationsQueryDto } from './dto/list-certifications-query.dto';
import type { UpdateCertificationDto } from './dto/update-certification.dto';

@Injectable()
export class CertificationsService {
  constructor(
    private readonly repository: CertificationsRepository,
    private readonly departmentsService: DepartmentsService,
    private readonly usersService: UsersService,
    private readonly certificationTypesService: CertificationTypesService,
  ) {}

  async listByDepartment(
    departmentId: string,
    { search, status, page, pageSize }: ListCertificationsQueryDto,
  ): Promise<PaginatedResponse<CertificationWithValidity>> {
    await this.departmentsService.get(departmentId);
    const { items, total } = await this.repository.findManyByDepartment(
      departmentId,
      search,
      status,
      getToday(),
      (page - 1) * pageSize,
      pageSize,
    );
    return { items: items.map((item) => this.withValidity(item)), total, page, pageSize };
  }

  async listByUser(
    owner: CertificationOwner,
    { page, pageSize }: PaginationQueryDto,
  ): Promise<PaginatedResponse<CertificationWithValidity>> {
    await this.usersService.get(owner.departmentId, owner.userId);
    const { items, total } = await this.repository.findManyByUser(owner, (page - 1) * pageSize, pageSize);
    return { items: items.map((item) => this.withValidity(item)), total, page, pageSize };
  }

  async get(owner: CertificationOwner, id: string): Promise<CertificationWithValidity> {
    const entity = await this.repository.findById(owner, id);
    if (!entity) throw new NotFoundException();
    return this.withValidity(entity);
  }

  async create(owner: CertificationOwner, dto: CreateCertificationDto): Promise<CertificationWithValidity> {
    const { typeId, number, issuer } = dto;
    const issuedOn = new Date(dto.issuedOn);
    const expiresOn = dto.expiresOn ? new Date(dto.expiresOn) : null;
    this.assertDates(issuedOn, expiresOn);
    await this.departmentsService.getActive(owner.departmentId);
    await this.usersService.get(owner.departmentId, owner.userId);
    await this.certificationTypesService.get(owner.departmentId, typeId);
    return this.withValidity(await this.repository.create(owner.userId, { typeId, number, issuer, issuedOn, expiresOn }));
  }

  async update(owner: CertificationOwner, id: string, dto: UpdateCertificationDto): Promise<CertificationWithValidity> {
    const { typeId, number, issuer } = dto;
    const current = await this.get(owner, id);
    const issuedOn = dto.issuedOn ? new Date(dto.issuedOn) : current.issuedOn;
    const expiresOn = dto.expiresOn === undefined ? current.expiresOn : dto.expiresOn ? new Date(dto.expiresOn) : null;
    this.assertDates(issuedOn, expiresOn);
    if (typeId) await this.certificationTypesService.get(owner.departmentId, typeId);
    return this.change(owner, id, CertificationStatus.DRAFT, { typeId, number, issuer, issuedOn, expiresOn });
  }

  async remove(owner: CertificationOwner, id: string): Promise<void> {
    if (await this.repository.deleteDraft(owner, id)) return;
    await this.get(owner, id);
    throw new ConflictException();
  }

  async submit(owner: CertificationOwner, id: string, session: SessionUser): Promise<CertificationWithValidity> {
    return this.change(owner, id, CertificationStatus.DRAFT, {
      status: CertificationStatus.PENDING,
      submittedAt: new Date(),
      submittedBy: await this.getEmail(session),
      reviewedAt: null,
      reviewedBy: null,
      rejectReason: null,
    });
  }

  async approve(owner: CertificationOwner, id: string, session: SessionUser): Promise<CertificationWithValidity> {
    return this.change(owner, id, CertificationStatus.PENDING, {
      status: CertificationStatus.APPROVED,
      reviewedAt: new Date(),
      reviewedBy: await this.getEmail(session),
    });
  }

  async reject(owner: CertificationOwner, id: string, session: SessionUser, reason: string): Promise<CertificationWithValidity> {
    return this.change(owner, id, CertificationStatus.PENDING, {
      status: CertificationStatus.REJECTED,
      reviewedAt: new Date(),
      reviewedBy: await this.getEmail(session),
      rejectReason: reason,
    });
  }

  /** Keeps the review, so the reason stays readable while the draft is corrected. */
  reopen(owner: CertificationOwner, id: string): Promise<CertificationWithValidity> {
    return this.change(owner, id, CertificationStatus.REJECTED, { status: CertificationStatus.DRAFT });
  }

  async revoke(owner: CertificationOwner, id: string, session: SessionUser, reason: string): Promise<CertificationWithValidity> {
    return this.change(owner, id, CertificationStatus.APPROVED, {
      revokedAt: new Date(),
      revokedBy: await this.getEmail(session),
      revokeReason: reason,
    });
  }

  /** The email, not the id: the history must stay readable once that user is deleted. */
  private async getEmail({ departmentId, userId }: SessionUser): Promise<string> {
    return (await this.usersService.get(departmentId, userId)).email;
  }

  private async change(
    owner: CertificationOwner,
    id: string,
    from: CertificationStatus,
    data: Prisma.CertificationUncheckedUpdateManyInput,
  ): Promise<CertificationWithValidity> {
    const hasChanged = await this.repository.updateFrom(owner, id, { status: from, revokedAt: null }, data);
    const entity = await this.get(owner, id);
    if (!hasChanged) throw new ConflictException();
    return entity;
  }

  private assertDates(issuedOn: Date, expiresOn: Date | null): void {
    if (issuedOn > getToday() || (expiresOn && expiresOn <= issuedOn)) throw new BadRequestException();
  }

  private withValidity(entity: CertificationRecord): CertificationWithValidity {
    return { ...entity, validity: getValidity(entity, getToday()) };
  }
}
