"use client";

import { Field } from "@/shared/components/field";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  Typography,
} from "@tomato/ui";
import { type FormEvent, useId, useState } from "react";
import { QUESTION_TYPE_LABELS, QuestionType } from "../../exam.constants";
import { questionSchema, type QuestionInput } from "../../exam.schemas";
import type { Question } from "../../exam.types";
import { fromQuestionDraft, hasOptions, type QuestionDraft, toQuestionDraft } from "../../exam.utils";
import { QuestionOptionsField } from "./question-options-field";

interface QuestionFormProps {
  /** Without an item, the form creates one. */
  question: Question | null;
  onSubmit: (input: QuestionInput) => Promise<void>;
  onClose: () => void;
}

function QuestionForm({ question, onSubmit, onClose }: QuestionFormProps) {
  const name = useId();
  const [draft, setDraft] = useState<QuestionDraft>(() => toQuestionDraft(question));
  const [isChecked, setIsChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const parsed = questionSchema.safeParse(fromQuestionDraft(draft));
  const change = (changes: Partial<QuestionDraft>) => setDraft((current) => ({ ...current, ...changes }));
  const getErrors = (...fields: (keyof QuestionInput)[]) =>
    isChecked
      ? [
          ...new Set(
            parsed.error?.issues
              .filter(({ path }) => fields.some((field) => field === path[0]))
              .map(({ message }) => message),
          ),
        ]
      : [];
  const [answerError] = getErrors("answer");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsChecked(true);
    if (!parsed.success) return;
    setIsSubmitting(true);
    setHasFailed(false);
    try {
      await onSubmit(parsed.data);
      onClose();
    } catch {
      setHasFailed(true);
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="grid min-w-0 gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{question ? "Edit question" : "New question"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>The correct answer is used to grade the tests.</Typography>
        </DialogDescription>
      </DialogHeader>
      <Field label="Type">
        {(controlProps) => (
          <Select
            value={draft.type}
            onValueChange={(type) =>
              change({
                type: type as QuestionType,
                correctIds: type === QuestionType.SINGLE_CHOICE ? draft.correctIds.slice(0, 1) : draft.correctIds,
              })
            }
          >
            <SelectTrigger {...controlProps} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(QuestionType).map((type) => (
                <SelectItem key={type} value={type}>
                  <Typography>{QUESTION_TYPE_LABELS[type]}</Typography>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>
      <Field label="Question" error={getErrors("content")[0]}>
        {(controlProps) => (
          <Textarea
            {...controlProps}
            required
            value={draft.content}
            onChange={(event) => change({ content: event.target.value })}
          />
        )}
      </Field>
      {hasOptions(draft.type) && (
        <QuestionOptionsField draft={draft} errors={getErrors("options", "answer")} onChange={change} />
      )}
      {draft.type === QuestionType.TRUE_FALSE && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">
            <Typography>Correct answer</Typography>
          </legend>
          <div className="flex gap-6">
            {[true, false].map((value) => (
              <label key={String(value)} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={name}
                  checked={draft.isTrue === value}
                  onChange={() => change({ isTrue: value })}
                  className="size-4 accent-primary"
                />
                <Typography>{value ? "True" : "False"}</Typography>
              </label>
            ))}
          </div>
          {answerError && (
            <Typography as="p" role="alert" className="text-sm text-danger">
              {answerError}
            </Typography>
          )}
        </fieldset>
      )}
      {draft.type === QuestionType.SHORT_TEXT && (
        <Field
          label="Accepted answers"
          hint="One per line. Upper and lower case are the same."
          error={answerError}
        >
          {(controlProps) => (
            <Textarea
              {...controlProps}
              required
              value={draft.texts}
              onChange={(event) => change({ texts: event.target.value })}
            />
          )}
        </Field>
      )}
      {hasFailed && (
        <Typography as="p" role="alert" className="text-sm text-danger">
          Could not save the question.
        </Typography>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            <Typography>Cancel</Typography>
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          <Typography>{question ? "Save" : "Add"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}

interface QuestionFormDialogProps extends QuestionFormProps {
  isOpen: boolean;
}

export function QuestionFormDialog({ isOpen, ...props }: QuestionFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && props.onClose()}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto">
        <QuestionForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
