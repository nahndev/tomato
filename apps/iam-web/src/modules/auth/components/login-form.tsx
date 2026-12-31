"use client";

import { FormField } from "@/shared/components/form-field";
import { FormHeading } from "@/shared/components/form-heading";
import { IAM_NAME } from "@/shared/constants/app.constants";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { startLogin } from "@/shared/lib/login-url";
import { Button, Spinner, Typography } from "@tomato/ui";
import { type FormEvent, useEffect, useState } from "react";
import { login } from "../services/auth.service";

function describeError(error: unknown) {
  switch (getApiErrorCode(error)) {
    case ErrorCode.UNAUTHORIZED:
    case ErrorCode.VALIDATION_FAILED:
      return "Wrong email or password.";
    case ErrorCode.TOO_MANY_REQUESTS:
      return "Too many attempts. Try again in 15 minutes.";
    default:
      return "Could not log in. Try again.";
  }
}

interface LoginFormProps {
  interactionId: string | null;
}

export function LoginForm({ interactionId }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!interactionId) startLogin();
  }, [interactionId]);

  if (!interactionId) return <Spinner className="mx-auto" />;

  if (isExpired)
    return (
      <div className="flex flex-col gap-4">
        <FormHeading
          title="This login has expired"
          description="Go back to the app you came from and try again, or open your account."
        />
        <Button asChild>
          <a href="/account">
            <Typography>Open my account</Typography>
          </a>
        </Button>
      </div>
    );

  async function handleSubmit(event: FormEvent, id: string) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      window.location.assign(await login(id, { email, password }));
    } catch (caught) {
      if (getApiErrorCode(caught) === ErrorCode.NOT_FOUND) setIsExpired(true);
      setError(describeError(caught));
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event, interactionId)} className="flex flex-col gap-4">
      <FormHeading title="Log in" description={`Use your ${IAM_NAME} account.`} />
      <FormField
        label="Email"
        type="email"
        name="email"
        autoComplete="username"
        autoFocus
        required
        value={email}
        onChange={setEmail}
      />
      <FormField
        label="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={setPassword}
        error={error}
      />
      <Button type="submit" disabled={!email || !password || isSubmitting}>
        <Typography>Log in</Typography>
      </Button>
      <Typography as="p" className="text-sm text-muted-foreground">
        Forgot your password? Ask an administrator for a new link.
      </Typography>
    </form>
  );
}
