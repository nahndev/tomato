"use client";

import { Button, Input, Typography } from "@tomato/ui";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useId } from "react";
import { QUESTION_OPTION_MAX_COUNT, QuestionType } from "../../exam.constants";
import { createOption, type QuestionDraft } from "../../exam.utils";

interface QuestionOptionsFieldProps {
  draft: QuestionDraft;
  errors: string[];
  onChange: (changes: Partial<QuestionDraft>) => void;
}

export function QuestionOptionsField({ draft: { type, options, correctIds }, errors, onChange }: QuestionOptionsFieldProps) {
  const name = useId();
  const isMultiple = type === QuestionType.MULTIPLE_CHOICE;

  function toggleCorrect(id: string) {
    if (!isMultiple) return onChange({ correctIds: [id] });
    onChange({
      correctIds: correctIds.includes(id) ? correctIds.filter((correctId) => correctId !== id) : [...correctIds, id],
    });
  }

  function remove(id: string) {
    onChange({
      options: options.filter((option) => option.id !== id),
      correctIds: correctIds.filter((correctId) => correctId !== id),
    });
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">
        <Typography>{isMultiple ? "Options (check the correct ones)" : "Options (select the correct one)"}</Typography>
      </legend>
      {options.map((option, index) => (
        <div key={option.id} className="flex items-center gap-2">
          <input
            type={isMultiple ? "checkbox" : "radio"}
            name={name}
            checked={correctIds.includes(option.id)}
            onChange={() => toggleCorrect(option.id)}
            aria-label={`Option ${index + 1} is correct`}
            className="size-4 shrink-0 accent-primary"
          />
          <Input
            value={option.label}
            onChange={(event) =>
              onChange({
                options: options.map((current) =>
                  current.id === option.id ? { ...current, label: event.target.value } : current,
                ),
              })
            }
            aria-label={`Option ${index + 1}`}
            placeholder={`Option ${index + 1}`}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove option ${index + 1}`}
            onClick={() => remove(option.id)}
          >
            <Trash2Icon />
          </Button>
        </div>
      ))}
      {errors.map((error) => (
        <Typography key={error} as="p" role="alert" className="text-sm text-danger">
          {error}
        </Typography>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={options.length >= QUESTION_OPTION_MAX_COUNT}
        onClick={() => onChange({ options: [...options, createOption()] })}
      >
        <PlusIcon />
        <Typography>Add option</Typography>
      </Button>
    </fieldset>
  );
}
