import { z } from "zod";
import {
  QUESTION_CONTENT_MAX_LENGTH,
  QUESTION_OPTION_LABEL_MAX_LENGTH,
  QUESTION_OPTION_MAX_COUNT,
  QUESTION_OPTION_MIN_COUNT,
  QUESTION_TEXT_MAX_COUNT,
  QUESTION_TEXT_MAX_LENGTH,
  QuestionType,
  TEST_KIT_NAME_MAX_LENGTH,
} from "./exam.constants";

export const testKitSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(TEST_KIT_NAME_MAX_LENGTH, "This name is too long."),
});

export type TestKitInput = z.output<typeof testKitSchema>;

const content = z
  .string()
  .trim()
  .min(1, "Enter the question.")
  .max(QUESTION_CONTENT_MAX_LENGTH, "This question is too long.");

const options = z
  .array(
    z.object({
      id: z.string(),
      label: z
        .string()
        .trim()
        .min(1, "Fill in or remove the empty options.")
        .max(QUESTION_OPTION_LABEL_MAX_LENGTH, "An option is too long."),
    }),
  )
  .min(QUESTION_OPTION_MIN_COUNT, `Add at least ${QUESTION_OPTION_MIN_COUNT} options.`)
  .max(QUESTION_OPTION_MAX_COUNT, `Keep at most ${QUESTION_OPTION_MAX_COUNT} options.`);

const noOptions = z.array(z.never());

export const questionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal(QuestionType.SINGLE_CHOICE),
    content,
    options,
    answer: z.string("Choose the correct option."),
  }),
  z.object({
    type: z.literal(QuestionType.MULTIPLE_CHOICE),
    content,
    options,
    answer: z.array(z.string()).min(1, "Choose at least one correct option."),
  }),
  z.object({
    type: z.literal(QuestionType.TRUE_FALSE),
    content,
    options: noOptions,
    answer: z.boolean("Choose the correct answer."),
  }),
  z.object({
    type: z.literal(QuestionType.SHORT_TEXT),
    content,
    options: noOptions,
    answer: z
      .array(z.string().max(QUESTION_TEXT_MAX_LENGTH, "An accepted answer is too long."))
      .min(1, "Enter at least one accepted answer.")
      .max(QUESTION_TEXT_MAX_COUNT, `Keep at most ${QUESTION_TEXT_MAX_COUNT} accepted answers.`),
  }),
]);

export type QuestionInput = z.output<typeof questionSchema>;
