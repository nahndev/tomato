"use client";

import { FormHeading } from "@/shared/components/form-heading";
import { IAM_NAME } from "@/shared/constants/app.constants";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { Button, Typography } from "@tomato/ui";
import { type FormEvent, useState } from "react";
import { newPasswordSchema } from "../account.schemas";
import { redeemPasswordLink } from "../services/account.service";
import { NewPasswordFields } from "./new-password-fields";

// In the fragment, so that no server sees the token.
const readToken = () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";

export function SetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const isValid = newPasswordSchema.safeParse({ password, confirmation }).success;

  if (isDone)
    return (
      <div className="flex flex-col gap-4">
        <FormHeading title="Your password is set" description={`Use it to log in to ${IAM_NAME}.`} />
        <Button asChild>
          <a href="/account">
            <Typography>Log in</Typography>
          </a>
        </Button>
      </div>
    );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await redeemPasswordLink(readToken(), password);
      setIsDone(true);
    } catch (caught) {
      setError(
        getApiErrorCode(caught) === ErrorCode.NOT_FOUND
          ? "This link has expired or was already used. Ask an administrator for a new one."
          : "Could not set the password. Try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
      <FormHeading title="Set your password" description="This logs you out everywhere else." />
      <NewPasswordFields
        password={password}
        confirmation={confirmation}
        onPasswordChange={setPassword}
        onConfirmationChange={setConfirmation}
      />
      {error && (
        <Typography as="p" role="alert" className="text-sm text-danger">
          {error}
        </Typography>
      )}
      <Button type="submit" disabled={!isValid || isSubmitting}>
        <Typography>Set password</Typography>
      </Button>
    </form>
  );
}
