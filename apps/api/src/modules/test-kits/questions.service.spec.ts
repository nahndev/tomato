import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QuestionType } from './questions.constants';
import type { QuestionsRepository } from './questions.repository';
import { QuestionsService } from './questions.service';
import type { TestKitsService } from './test-kits.service';

describe('QuestionsService', () => {
  const repository = { create: vi.fn(), update: vi.fn(), reorder: vi.fn(), delete: vi.fn() };
  const testKits = { get: vi.fn() };
  const service = new QuestionsService(
    repository as unknown as QuestionsRepository,
    testKits as unknown as TestKitsService,
  );

  beforeEach(() => vi.resetAllMocks());

  it('stores the accepted texts once, trimmed, and no options', async () => {
    await service.create('kit', {
      type: QuestionType.SHORT_TEXT,
      content: 'Capital of France?',
      options: [{ id: 'a', label: 'Unused' }],
      answer: [' Paris ', 'paris', 'Lutetia'],
    });
    expect(repository.create).toHaveBeenCalledWith('kit', {
      type: QuestionType.SHORT_TEXT,
      content: 'Capital of France?',
      options: [],
      answer: ['Paris', 'Lutetia'],
    });
  });

  it('refuses an order that does not match the questions of the kit', async () => {
    repository.reorder.mockResolvedValue(false);
    await expect(service.reorder('kit', { questionIds: ['a'] })).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns 404 for a question of another kit', async () => {
    repository.update.mockResolvedValue(null);
    repository.delete.mockResolvedValue(false);
    const question = { type: QuestionType.TRUE_FALSE, content: 'Sure?', options: [], answer: true };
    await expect(service.update('kit', 'a', question)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove('kit', 'a')).rejects.toBeInstanceOf(NotFoundException);
  });
});
