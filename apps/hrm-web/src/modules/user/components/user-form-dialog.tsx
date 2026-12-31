"use client";

import { useAllJobs } from "@/modules/job";
import { Field } from "@/shared/components/field";
import { FormField } from "@/shared/components/form-field";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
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
import { VirtualMultiSelect } from "@tomato/ui/client";
import { type FormEvent, useState } from "react";
import { userSchema, type UserDraft, type UserInput } from "../user.schemas";
import type { User } from "../user.types";

interface UserFormProps {
  departmentId: string;
  /** Without a user, the form creates one. */
  user: User | null;
  onSubmit: (input: UserInput) => Promise<void>;
  onClose: () => void;
}

function UserForm({ departmentId, user, onSubmit, onClose }: UserFormProps) {
  const { jobs, isLoading: isLoadingJobs, hasError: hasJobsError } = useAllJobs(departmentId);
  const [draft, setDraft] = useState<UserDraft>({
    name: user?.name ?? "",
    familyName: user?.familyName ?? "",
    email: user?.email ?? "",
    eid: user?.eid ?? "",
    tel: user?.tel ?? "",
    jobIds: user?.jobs.map(({ job }) => job.id) ?? [],
  });
  const [isChecked, setIsChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const parsed = userSchema.safeParse(draft);
  const getError = (field: keyof UserDraft) =>
    isChecked ? parsed.error?.issues.find(({ path }) => path[0] === field)?.message : undefined;
  const getFieldProps = (field: Exclude<keyof UserDraft, "jobIds">) => ({
    value: draft[field],
    onChange: (value: string) => setDraft({ ...draft, [field]: value }),
    error: getError(field),
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsChecked(true);
    if (!parsed.success) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(parsed.data);
      onClose();
    } catch (error) {
      setSubmitError(
        getApiErrorCode(error) === ErrorCode.CONFLICT
          ? "This email or EID is already in use."
          : "Could not save the user.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{user ? "Edit user" : "New user"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>Name, email and at least one job are required.</Typography>
        </DialogDescription>
      </DialogHeader>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <FormField label="Name" required {...getFieldProps("name")} />
        <FormField label="Family name" {...getFieldProps("familyName")} />
        <FormField label="Email" type="email" required {...getFieldProps("email")} />
        <FormField label="Tel" type="tel" {...getFieldProps("tel")} />
        <FormField label="EID" {...getFieldProps("eid")} />
        <Field label="Jobs" error={hasJobsError ? "Could not load the jobs." : getError("jobIds")}>
          {(controlProps) => (
            <VirtualMultiSelect
              {...controlProps}
              options={jobs.map(({ id, name }) => ({ value: id, label: name }))}
              value={draft.jobIds}
              onValueChange={(jobIds) => setDraft({ ...draft, jobIds })}
              placeholder={isLoadingJobs ? "Loading…" : "Choose jobs"}
              searchPlaceholder="Search jobs"
              emptyMessage={jobs.length === 0 ? "This department has no jobs yet. Add them in Jobs." : "No job matches."}
              isDisabled={isLoadingJobs}
              className="w-full"
            />
          )}
        </Field>
      </div>
      {submitError && (
        <Typography as="p" role="alert" className="text-sm text-danger">
          {submitError}
        </Typography>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            <Typography>Cancel</Typography>
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          <Typography>{user ? "Save" : "Create"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}

interface UserFormDialogProps extends UserFormProps {
  isOpen: boolean;
}

export function UserFormDialog({ isOpen, ...props }: UserFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && props.onClose()}>
      <DialogContent>
        <UserForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
