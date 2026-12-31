"use client";

import { useAllJobs } from "@/modules/job";
import { useRoles } from "@/modules/roles";
import { getApiError } from "@/shared/lib/api-client";
import { Checkbox, DataState, Input, Label, toast, Typography } from "@tomato/ui";
import { VirtualMultiSelect } from "@tomato/ui/client";
import { useId, useState, type ComponentProps } from "react";
import { AutoSaveIndicator } from "@/shared/components/auto-save-indicator";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { useAutoSave } from "@/shared/hooks/use-auto-save";
import { USER_AUTO_SAVE_DELAY } from "../user.constants";
import {
  userDetailSchema,
  type UserDetailDraft,
  type UserDetailInput,
} from "../user.schemas";
import { UserAddressesField } from "./user-addresses-field";
import type { User } from "../user.types";

function toDraft(user: User): UserDetailDraft {
  return {
    eid: user.eid ?? "",
    name: user.name,
    familyName: user.familyName ?? "",
    email: user.email,
    tel: user.tel ?? "",
    addresses: user.addresses.map((address) => ({
      ...address,
      postalCode: address.postalCode ?? "",
    })),
    roleIds: user.roles.map(({ roleId }) => roleId),
    jobIds: user.jobs.map(({ job }) => job.id),
  };
}

const toSaveErrorMessage = (error: unknown) =>
  getApiError(error)?.code === ErrorCode.CONFLICT
    ? "This email or EID is already in use"
    : "Could not save the user";

function Field({
  label,
  ...props
}: ComponentProps<typeof Input> & { label: string }) {
  const id = useId();
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}

interface UserDetailFormProps {
  user: User;
  onSubmit: (input: UserDetailInput) => Promise<void>;
}

export function UserDetailForm({ user, onSubmit }: UserDetailFormProps) {
  const roles = useRoles(user.departmentId);
  const jobs = useAllJobs(user.departmentId);
  const jobsId = useId();
  const [draft, setDraft] = useState(() => toDraft(user));

  const parsed = userDetailSchema.safeParse(draft);
  const invalidPaths = new Set(
    parsed.error?.issues.map((issue) => issue.path.join(".")),
  );
  const { status, error } = useAutoSave({
    value: parsed.success ? parsed.data : null,
    delay: USER_AUTO_SAVE_DELAY,
    save: onSubmit,
    onErrorAfterUnmount: (saveError) =>
      toast.error(toSaveErrorMessage(saveError)),
  });

  function toggleRole(roleId: string, isChecked: boolean) {
    setDraft({
      ...draft,
      roleIds: isChecked
        ? [...draft.roleIds, roleId]
        : draft.roleIds.filter((id) => id !== roleId),
    });
  }

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="size-full flex flex-col items-center"
    >
      <div className="flex-1 flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-4 max-w-[60em]">
          <Field
            label="EID"
            value={draft.eid}
            onChange={(event) =>
              setDraft({ ...draft, eid: event.target.value })
            }
            aria-invalid={invalidPaths.has("eid")}
          />
          <Field
            label="Name"
            value={draft.name}
            onChange={(event) =>
              setDraft({ ...draft, name: event.target.value })
            }
            aria-invalid={invalidPaths.has("name")}
          />
          <Field
            label="Family name"
            value={draft.familyName}
            onChange={(event) =>
              setDraft({ ...draft, familyName: event.target.value })
            }
            aria-invalid={invalidPaths.has("familyName")}
          />
        </div>
        <div className="grid gap-4 @lg:grid-cols-2">
          <Field
            label="Email"
            type="email"
            value={draft.email}
            onChange={(event) =>
              setDraft({ ...draft, email: event.target.value })
            }
            aria-invalid={invalidPaths.has("email")}
          />
          <Field
            label="Tel"
            type="tel"
            value={draft.tel}
            onChange={(event) =>
              setDraft({ ...draft, tel: event.target.value })
            }
            aria-invalid={invalidPaths.has("tel")}
          />
        </div>
        <fieldset className="grid gap-3">
          <legend className="mb-3 text-sm font-semibold"><Typography>Address</Typography></legend>
          <UserAddressesField
            value={draft.addresses}
            onChange={(addresses) => setDraft({ ...draft, addresses })}
            isInvalid={(index, field) =>
              invalidPaths.has(`addresses.${index}.${field}`)
            }
          />
        </fieldset>
        <fieldset className="grid gap-3">
          <legend className="mb-3 text-sm font-semibold"><Typography>Other</Typography></legend>
          <div className="grid justify-items-start gap-2">
            <Label htmlFor={jobsId}><Typography>Jobs</Typography></Label>
            <DataState
              isLoading={jobs.isLoading}
              hasError={jobs.hasError}
              isEmpty={jobs.jobs.length === 0}
              errorMessage="Could not load the jobs."
              emptyMessage="This department has no jobs yet."
              loadingClassName="justify-start py-0"
            >
              <VirtualMultiSelect
                id={jobsId}
                options={jobs.jobs.map(({ id, name }) => ({ value: id, label: name }))}
                value={draft.jobIds}
                onValueChange={(jobIds) => setDraft({ ...draft, jobIds })}
                placeholder="Choose jobs"
                searchPlaceholder="Search jobs"
                className="w-full max-w-md"
              />
            </DataState>
          </div>
          <div className="grid gap-2">
            <Typography as="p" className="text-sm font-medium">Role</Typography>
            <DataState
              isLoading={roles.isLoading}
              hasError={roles.hasError}
              isEmpty={roles.roles.length === 0}
              errorMessage="Could not load the roles."
              emptyMessage="This department has no roles yet."
              loadingClassName="justify-start py-0"
            >
              <ul className="grid gap-2 @lg:grid-cols-2">
                {roles.roles.map((role) => (
                  <li key={role.id}>
                    <Label className="font-normal">
                      <Checkbox
                        checked={draft.roleIds.includes(role.id)}
                        onCheckedChange={(checked) =>
                          toggleRole(role.id, checked === true)
                        }
                      />
                      <Typography className="truncate">{role.name}</Typography>
                    </Label>
                  </li>
                ))}
              </ul>
            </DataState>
          </div>
        </fieldset>
      </div>
      <div
        role="status"
        className="w-full sticky bottom-0 flex h-11 shrink-0 items-center bg-card justify-end gap-1.5 border-t border-border px-6 text-sm text-muted-foreground"
      >
        <AutoSaveIndicator
          status={status}
          errorMessage={toSaveErrorMessage(error)}
          invalidMessage={
            parsed.success ? undefined : "Fix the highlighted fields to save"
          }
        />
      </div>
    </form>
  );
}
