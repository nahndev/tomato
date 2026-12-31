import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsString,
  MaxLength,
  MinLength,
  registerDecorator,
  ValidateNested,
  type ValidationArguments,
} from 'class-validator';
import { Trim } from '../../../common';
import {
  QUESTION_CONTENT_MAX_LENGTH,
  QUESTION_OPTION_ID_MAX_LENGTH,
  QUESTION_OPTION_LABEL_MAX_LENGTH,
  QUESTION_OPTION_MAX_COUNT,
  QuestionType,
} from '../questions.constants';
import type { QuestionAnswer } from '../questions.types';
import { hasValidOptionCount, isValidAnswer } from '../questions.utils';

const createQuestionValidator =
  (name: string, validate: (question: QuestionDto) => boolean) => (): PropertyDecorator => (target, propertyKey) =>
    registerDecorator({
      name,
      target: target.constructor,
      propertyName: propertyKey as string,
      validator: { validate: (_, args?: ValidationArguments) => validate(args?.object as QuestionDto) },
    });

const HasOptionsOfType = createQuestionValidator('hasOptionsOfType', ({ type, options }) =>
  hasValidOptionCount(type, options),
);
const IsAnswerOfType = createQuestionValidator('isAnswerOfType', ({ type, options, answer }) =>
  isValidAnswer(type, options, answer),
);

export class QuestionOptionDto {
  @ApiProperty({ minLength: 1, maxLength: QUESTION_OPTION_ID_MAX_LENGTH })
  @IsString()
  @MinLength(1)
  @MaxLength(QUESTION_OPTION_ID_MAX_LENGTH)
  id!: string;

  @ApiProperty({ minLength: 1, maxLength: QUESTION_OPTION_LABEL_MAX_LENGTH })
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(QUESTION_OPTION_LABEL_MAX_LENGTH)
  label!: string;
}

export class QuestionDto {
  @ApiProperty({ enum: Object.values(QuestionType) })
  @IsIn(Object.values(QuestionType))
  type!: QuestionType;

  @ApiProperty({ minLength: 1, maxLength: QUESTION_CONTENT_MAX_LENGTH })
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(QUESTION_CONTENT_MAX_LENGTH)
  content!: string;

  @ApiProperty({
    type: [QuestionOptionDto],
    maxItems: QUESTION_OPTION_MAX_COUNT,
    description: 'Options of a choice; ignored for the other types',
  })
  @IsArray()
  @ArrayUnique((option: QuestionOptionDto | null) => option?.id)
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  @HasOptionsOfType()
  options: QuestionOptionDto[] = [];

  @ApiProperty({
    description:
      'By type: an option id (`single_choice`), option ids (`multiple_choice`), a boolean (`true_false`), accepted texts (`short_text`)',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }, { type: 'boolean' }],
  })
  @IsAnswerOfType()
  answer!: QuestionAnswer;
}
