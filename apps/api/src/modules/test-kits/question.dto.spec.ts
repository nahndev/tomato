import 'reflect-metadata';
import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { createValidationPipe } from '../../common';
import { QuestionDto } from './dto/question.dto';
import { QuestionType } from './questions.constants';

const OPTIONS = [
  { id: 'a', label: 'Red' },
  { id: 'b', label: 'Blue' },
];

const validate = (changes: object): Promise<QuestionDto> =>
  createValidationPipe().transform({ content: 'Which one?', ...changes }, { type: 'body', metatype: QuestionDto });

describe('QuestionDto', () => {
  it.each([
    { type: QuestionType.SINGLE_CHOICE, options: OPTIONS, answer: 'a' },
    { type: QuestionType.MULTIPLE_CHOICE, options: OPTIONS, answer: ['a', 'b'] },
    { type: QuestionType.TRUE_FALSE, answer: false },
    { type: QuestionType.SHORT_TEXT, answer: ['Paris'] },
  ])('accepts a $type with its answer', async (question) => {
    await expect(validate(question)).resolves.toMatchObject(question);
  });

  it.each([
    ['an unknown type', { type: 'essay', answer: 'a' }],
    ['a blank content', { type: QuestionType.TRUE_FALSE, answer: true, content: '  ' }],
    ['a single option', { type: QuestionType.SINGLE_CHOICE, options: OPTIONS.slice(0, 1), answer: 'a' }],
    ['a blank option', { type: QuestionType.SINGLE_CHOICE, options: [OPTIONS[0], { id: 'b', label: ' ' }], answer: 'a' }],
    ['options with the same id', { type: QuestionType.SINGLE_CHOICE, options: [OPTIONS[0], OPTIONS[0]], answer: 'a' }],
    ['options that are no objects', { type: QuestionType.SINGLE_CHOICE, options: [null, null], answer: 'a' }],
    ['no answer', { type: QuestionType.SINGLE_CHOICE, options: OPTIONS }],
    ['an unknown option as the answer', { type: QuestionType.SINGLE_CHOICE, options: OPTIONS, answer: 'c' }],
    ['no option as the answer', { type: QuestionType.MULTIPLE_CHOICE, options: OPTIONS, answer: [] }],
    ['the same option twice', { type: QuestionType.MULTIPLE_CHOICE, options: OPTIONS, answer: ['a', 'a'] }],
    ['a text as a boolean', { type: QuestionType.TRUE_FALSE, answer: 'true' }],
    ['a blank text', { type: QuestionType.SHORT_TEXT, answer: ['Paris', ' '] }],
  ])('refuses %s', async (_, question) => {
    await expect(validate(question)).rejects.toBeInstanceOf(BadRequestException);
  });
});
