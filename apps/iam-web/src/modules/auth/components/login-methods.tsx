"use client";

import { FormHeading } from "@/shared/components/form-heading";
import { startLogin } from "@/shared/lib/login-url";
import { Button, Spinner, Typography } from "@tomato/ui";
import { KeyRoundIcon, type LucideIcon } from "lucide-react";
import { type ComponentType, useEffect, useState } from "react";
import { LoginMethod } from "../auth.constants";
import type { LoginMethodProps } from "../auth.types";
import { LoginForm } from "./login-form";

interface LoginMethodItem {
  label: string;
  Icon: LucideIcon;
  Component: ComponentType<LoginMethodProps>;
}

const LOGIN_METHODS: Record<LoginMethod, LoginMethodItem> = {
  [LoginMethod.SSO]: { label: "Continue with SSO", Icon: KeyRoundIcon, Component: LoginForm },
};

interface LoginMethodsProps {
  interactionId: string | null;
}

export function LoginMethods({ interactionId }: LoginMethodsProps) {
  const [method, setMethod] = useState<LoginMethod | null>(null);

  useEffect(() => {
    if (!interactionId) startLogin();
  }, [interactionId]);

  if (!interactionId) return <Spinner className="mx-auto" />;

  if (method) {
    const { Component } = LOGIN_METHODS[method];
    return <Component interactionId={interactionId} onBack={() => setMethod(null)} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <FormHeading title="Log in to Tomato" description="Choose how you want to log in." />
      {Object.values(LoginMethod).map((value) => {
        const { label, Icon } = LOGIN_METHODS[value];
        return (
          <Button key={value} onClick={() => setMethod(value)}>
            <Icon />
            <Typography>{label}</Typography>
          </Button>
        );
      })}
    </div>
  );
}
