"use client";

import { FormField } from "@/shared/components/form-field";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Typography,
} from "@tomato/ui";
import { type FormEvent, useState } from "react";
import { testKitSchema, type TestKitInput } from "../../exam.schemas";
import type { TestKit } from "../../exam.types";

interface TestKitFormProps {
  /** Without an item, the form creates one. */
  testKit: TestKit | null;
  onSubmit: (input: TestKitInput) => Promise<void>;
  onClose: () => void;
}

function TestKitForm({ testKit, onSubmit, onClose }: TestKitFormProps) {
  const [name, setName] = useState(testKit?.name ?? "");
  const [isChecked, setIsChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const parsed = testKitSchema.safeParse({ name });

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
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{testKit ? "Rename test kit" : "New test kit"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>A set of questions that exams draw from.</Typography>
        </DialogDescription>
      </DialogHeader>
      <FormField
        label="Name"
        required
        value={name}
        onChange={setName}
        error={isChecked ? parsed.error?.issues[0]?.message : undefined}
      />
      {hasFailed && (
        <Typography as="p" role="alert" className="text-sm text-danger">
          Could not save the test kit.
        </Typography>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            <Typography>Cancel</Typography>
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          <Typography>{testKit ? "Save" : "Create"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}

interface TestKitFormDialogProps extends TestKitFormProps {
  isOpen: boolean;
}

export function TestKitFormDialog({ isOpen, ...props }: TestKitFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && props.onClose()}>
      <DialogContent>
        <TestKitForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
