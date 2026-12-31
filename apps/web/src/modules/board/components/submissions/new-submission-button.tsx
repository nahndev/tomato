"use client";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  toast,
  Typography,
} from "@tomato/ui";
import { VirtualSelect } from "@tomato/ui/client";
import { SUBMISSION_TITLE_WIDGET_TYPES } from "@tomato/constants";
import { PlusIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { SUBMISSION_TITLE_MAX_LENGTH } from "../../board.constants";
import { createSubmissionSchema, type CreateSubmissionInput } from "../../board.schemas";
import type { BoardTemplate } from "../../board.types";

function hasTitleWidget(template: BoardTemplate | undefined): boolean {
  const widgets = Object.values(template?.template.versions[0]?.snapshot.widgets ?? {});
  return widgets.some(({ isSubmissionTitle, type }) => isSubmissionTitle && SUBMISSION_TITLE_WIDGET_TYPES.includes(type));
}

interface NewSubmissionButtonProps {
  templates: BoardTemplate[];
  onCreate: (input: CreateSubmissionInput) => Promise<void>;
}

export function NewSubmissionButton({ templates, onCreate }: NewSubmissionButtonProps) {
  const publishedTemplates = templates.filter((template) => template.template.versions.length > 0);
  const [isOpen, setIsOpen] = useState(false);
  const [templateId, setTemplateId] = useState("");
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isTitleOptional = hasTitleWidget(publishedTemplates.find((template) => template.templateId === templateId));
  const parsed = createSubmissionSchema.safeParse({ templateId, title });
  const canCreate = parsed.success && (isTitleOptional || parsed.data.title !== "");

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen);
    setTemplateId(nextOpen ? (publishedTemplates[0]?.templateId ?? "") : "");
    setTitle("");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!parsed.success || !canCreate) return;
    setIsSubmitting(true);
    try {
      await onCreate(parsed.data);
    } catch {
      toast.error("Could not create the submission");
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button disabled={publishedTemplates.length === 0}>
          <PlusIcon className="size-4" strokeWidth={2} />
          <Typography>New submission</Typography>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle><Typography>New submission</Typography></DialogTitle>
            <DialogDescription><Typography>Name the submission and pick the template to fill in. Its newest published version is used.</Typography></DialogDescription>
          </DialogHeader>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={isTitleOptional ? "Submission name (optional)" : "Submission name"}
            aria-label="Submission name"
            maxLength={SUBMISSION_TITLE_MAX_LENGTH}
          />
          {isTitleOptional && (
            <Typography as="p" className="-mt-2 text-xs text-muted-foreground">
              This template names the submission from one of its fields; the name is used until that field is filled.
            </Typography>
          )}
          <VirtualSelect
            aria-label="Template"
            options={publishedTemplates.map(({ templateId: value, template }) => ({
              value,
              label: `${template.name} v${template.versions[0]?.version}`,
            }))}
            value={templateId}
            onValueChange={setTemplateId}
            placeholder="Template"
            searchPlaceholder="Search templates"
            emptyMessage="No templates"
            className="w-full"
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                <Typography>Cancel</Typography>
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!canCreate || isSubmitting}>
              <Typography>Create</Typography>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
