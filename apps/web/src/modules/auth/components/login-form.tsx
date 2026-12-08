"use client";

import { getApiError } from "@/shared/lib/api-client";
import { ErrorCode } from "@tomato/constants";
import { Button, Input, Label, Typography } from "@tomato/ui";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { loginSchema } from "../auth.schemas";
import { getSafeNextPath } from "../auth.utils";
import { useSession } from "../hooks/use-session";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useSession();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const parsed = loginSchema.safeParse({ email });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!parsed.success) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await login(parsed.data);
      router.replace(getSafeNextPath(searchParams.get("next"), "/system"));
    } catch (caught) {
      setError(
        getApiError(caught)?.code === ErrorCode.NOT_FOUND ? "No user has this email." : "Could not connect.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-card p-6 shadow-card">
      <div className="flex flex-col gap-1">
        <Typography as="h1" className="text-lg font-semibold">
          Sign in
        </Typography>
        <Typography as="p" className="text-sm text-muted-foreground">
          Connect as an existing user with their email.
        </Typography>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="login-email">
          <Typography>Email</Typography>
        </Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@company.com"
          aria-invalid={error ? true : undefined}
        />
        {error && (
          <Typography as="p" role="alert" className="text-sm text-danger">
            {error}
          </Typography>
        )}
      </div>
      <Button type="submit" disabled={!parsed.success || isSubmitting}>
        <Typography>Connect as</Typography>
      </Button>
    </form>
  );
}
