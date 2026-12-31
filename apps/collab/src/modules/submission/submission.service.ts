import { Injectable, Logger } from '@nestjs/common';
import type { SubmissionValueEntries } from './submission.types';
import { SubmissionDocumentName } from '@tomato/protocol';
import type * as Y from 'yjs';
import { SubmissionApiClient } from './submission-api.client';
import { SubmissionDocKey } from './submission.constants';

/** The Yjs item behind a map key; its clock changes every time the key is written. */
interface YMapInternals {
  _map: Map<string, { id: { clock: number } }>;
}

export function extractEntries(doc: Y.Doc, key: SubmissionDocKey): SubmissionValueEntries {
  const map = doc.getMap<unknown>(key);
  const { _map: items } = map as unknown as YMapInternals;
  const entries: SubmissionValueEntries = {};
  for (const key of map.keys()) {
    const item = items.get(key);
    if (item) entries[key] = { value: map.get(key), clock: item.id.clock };
  }
  return entries;
}

@Injectable()
export class SubmissionService {
  private readonly logger = new Logger(SubmissionService.name);

  constructor(private readonly apiClient: SubmissionApiClient) {}

  async sync(documentName: string, doc: Y.Doc): Promise<void> {
    const submissionId = SubmissionDocumentName.parse(documentName)?.submissionId;
    if (!submissionId) return;

    const values = extractEntries(doc, SubmissionDocKey.VALUES);
    const meta = extractEntries(doc, SubmissionDocKey.META);
    if (Object.keys(values).length === 0 && Object.keys(meta).length === 0) return;

    try {
      await this.apiClient.putValues(submissionId, values, meta);
    } catch (error) {
      this.logger.warn(`Could not sync submission ${submissionId}: ${(error as Error).message}`);
    }
  }
}
