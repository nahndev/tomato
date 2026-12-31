"use client";

import { useMe } from "@/modules/auth";
import { FormField } from "@/shared/components/form-field";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Button, toast, Typography } from "@tomato/ui";
import { type FormEvent, useState } from "react";
import { accountKeys } from "../account.keys";
import { newPasswordSchema } from "../account.schemas";
import { changePassword } from "../services/account.service";
import { NewPasswordFields } from "./new-password-fields";

function describeError(error: unknown) {
  switch (getApiErrorCode(error)) {
    case ErrorCode.FORBIDDEN:
      return "This is not your current password.";
    case ErrorCode.TOO_MANY_REQUESTS:
      return "Too many attempts. Try again in 15 minutes.";
    default:
      return "Could not change the password.";
  }
}

export function ChangePasswordForm() {
  const queryClient = useQueryClient();
  const { account } = useMe();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isValid = currentPassword !== "" && newPasswordSchema.safeParse({ password, confirmation }).success;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await changePassword({ currentPassword, newPassword: password });
      setCurrentPassword("");
      setPassword("");
      setConfirmation("");
      toast.success("Password changed. Your other sessions are logged out.");
      void queryClient.invalidateQueries({ queryKey: accountKeys.sessions });
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="password-heading" className="flex flex-col gap-4">
      <Typography as="h1" id="password-heading" className="text-lg font-semibold">
        Password
      </Typography>
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="flex max-w-md flex-col gap-4 rounded-lg bg-card p-6 shadow-card"
      >
        {/* Tells password managers which account to update. */}
        <input type="hidden" name="username" autoComplete="username" value={account?.email ?? ""} readOnly />
        <FormField
          label="Current password"
          type="password"
          autoComplete="current-password"
          required
          value={currentPassword}
          onChange={setCurrentPassword}
          error={error}
        />
        <NewPasswordFields
          password={password}
          confirmation={confirmation}
          onPasswordChange={setPassword}
          onConfirmationChange={setConfirmation}
        />
        <Button type="submit" disabled={!isValid || isSubmitting} className="self-start">
          <Typography>Change password</Typography>
        </Button>
      </form>
    </section>
  );
}
