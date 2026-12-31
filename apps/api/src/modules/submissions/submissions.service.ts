import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ErrorCode } from "@tomato/constants";
import { EventBusService } from "@tomato/events";
import type { PaginatedResponse, PaginationQueryDto } from "../../common";
import { buildDisplayDoc, resolveTitle } from "./display/submission-display.mapper";
import type { CreateSubmissionDto } from "./dto/create-submission.dto";
import { SubmissionBehaviorsService } from "./submission-behaviors.service";
import { SubmissionMetaService } from "./submission-meta.service";
import { SubmissionValuesService } from "./submission-values.service";
import { SubmissionsRepository } from "./submissions.repository";
import type {
  SubmissionDetailEntity,
  SubmissionEntity,
  SubmissionFilter,
  SubmissionValueEntries,
} from "./submissions.types";
import { MetaChanges, ValueChanges } from "./value-changes";
import { ApplyChangesContext } from "./apply-changes-context";
import { SubmissionCreatedEvent, SubmissionRemovedEvent, SubmissionUpdatedEvent } from "./submissions.events";

@Injectable()
export class SubmissionsService {
  constructor(
    private readonly repository: SubmissionsRepository,
    private readonly behaviors: SubmissionBehaviorsService,
    private readonly values: SubmissionValuesService,
    private readonly meta: SubmissionMetaService,
    private readonly events: EventBusService,
  ) {}

  async list(
    filters: SubmissionFilter[],
    { page, pageSize }: PaginationQueryDto,
  ): Promise<PaginatedResponse<SubmissionEntity>> {
    if (filters.length === 0) return { items: [], total: 0, page, pageSize };
    const { items, total } = await this.repository.findMany(
      filters,
      (page - 1) * pageSize,
      pageSize,
    );
    return { items, total, page, pageSize };
  }

  async get(id: string): Promise<SubmissionDetailEntity> {
    const entity = await this.repository.findById(id);
    if (!entity) throw new NotFoundException();
    return entity;
  }

  async create({ templateId, title = '' }: CreateSubmissionDto, createdById: string | null): Promise<SubmissionEntity> {
    const template = await this.repository.findLatestVersionTemplate(templateId);
    if (!template)
      throw new BadRequestException({
        details: { templateId: [ErrorCode.NOT_FOUND] },
      });

    const [version] = template.versions;
    if (!version) throw new ConflictException();

    const createdBy = createdById ? await this.repository.findCreator(createdById) : null;
    const createdAt = new Date();
    const submission = await this.repository.create(
      version.id,
      title,
      createdBy?.id ?? null,
      createdAt,
      buildDisplayDoc(
        new ApplyChangesContext({ givenTitle: title, createdAt, updatedAt: createdAt, createdBy, templateVersion: { ...version, template } }),
      ),
    );
    this.events.emit(new SubmissionCreatedEvent(submission));
    return submission;
  }

  async remove(id: string): Promise<void> {
    const templateIds = await this.repository.delete(id);
    if (!templateIds.length) throw new NotFoundException();
    this.events.emit(new SubmissionRemovedEvent(id, templateIds));
  }

  async applyChanges(
    id: string,
    values: SubmissionValueEntries,
    meta: SubmissionValueEntries = {},
  ): Promise<void> {
    const entity = await this.repository.findWithClocks(id);
    if (!entity) throw new NotFoundException();

    const changes = new ValueChanges(entity, values);
    const metaChanges = new MetaChanges(entity, meta);
    if (changes.isEmpty && metaChanges.isEmpty) return;

    const context = new ApplyChangesContext({ ...entity, updatedAt: new Date() });
    this.values.applyValues(context, changes);
    this.meta.applyMeta(context, metaChanges);
    await this.behaviors.applyBehaviors(context, changes);

    await this.updateFromContext(context);
  }

  private async updateFromContext(context: ApplyChangesContext): Promise<void> {
    const submission = await this.repository.updateValues(context.getId(), {
      data: context.getData(),
      dataClocks: context.getDataClocks(),
      dataDisplays: buildDisplayDoc(context),
      title: resolveTitle(context),
      givenTitle: context.getGivenTitle(),
      metaClocks: context.getMetaClocks(),
      updatedAt: context.getUpdatedAt(),
    });
    this.events.emit(new SubmissionUpdatedEvent(submission));
  }
}
