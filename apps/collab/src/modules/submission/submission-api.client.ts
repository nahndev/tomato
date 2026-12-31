import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { SubmissionValueEntries } from './submission.types';
import type { Env } from '../../config.schema';
import { INTERNAL_KEY_HEADER } from './submission.constants';

@Injectable()
export class SubmissionApiClient {
  private readonly baseUrl: string;
  private readonly internalKey: string;

  constructor(config: ConfigService<Env, true>) {
    this.baseUrl = config.get('API_URL', { infer: true }).replace(/\/$/, '');
    this.internalKey = config.get('INTERNAL_API_KEY', { infer: true });
  }

  async putValues(submissionId: string, values: SubmissionValueEntries, meta: SubmissionValueEntries): Promise<void> {
    const response = await fetch(`${this.baseUrl}/submissions/${submissionId}/values`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', [INTERNAL_KEY_HEADER]: this.internalKey },
      body: JSON.stringify({ values, meta }),
    });
    if (!response.ok) throw new Error(`${response.status}`);
  }
}
