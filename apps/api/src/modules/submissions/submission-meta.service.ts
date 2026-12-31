import { Injectable } from '@nestjs/common';
import type { MetaChanges } from './value-changes';
import type { ApplyChangesContext } from './apply-changes-context';
import { SubmissionDocMetaKey } from './submissions.constants';

@Injectable()
export class SubmissionMetaService {
  applyMeta(context: ApplyChangesContext, changes: MetaChanges): void {
    for (const [key, { value, clock }] of changes.toEntries()) {
      if (key === SubmissionDocMetaKey.TITLE && typeof value === 'string') context.setGivenTitle(value, clock);
    }
  }
}
