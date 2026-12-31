"use client";

import { Alert, AlertDescription, AlertTitle, Button, Typography } from "@tomato/ui";
import { KeyRoundIcon, GripIcon, NfcIcon } from "lucide-react";
import { useState } from "react";
import { LoginError, LoginMethod } from "../auth.constants";
import { getLoginUrl } from "../services/auth.service";
import { LoginHeading } from "./login-heading";
import { PinLogin } from "./pin-login";
import { RfidLogin } from "./rfid-login";

interface LoginMethodsProps {
  next?: string;
  error?: string;
}

export function LoginMethods({ next, error }: LoginMethodsProps) {
  const [method, setMethod] = useState<LoginMethod | null>(null);
  const hasNoAccess = error === LoginError.NO_ACCESS;

  if (method === LoginMethod.PIN) return <PinLogin onBack={() => setMethod(null)} />;
  if (method === LoginMethod.RFID) return <RfidLogin onBack={() => setMethod(null)} />;

  return (
    <div className="flex flex-col gap-4">
      <LoginHeading title="Log in to Tomato" description="Choose how you want to log in." />
      {error && (
        <Alert variant="destructive">
          <AlertTitle>
            <Typography>{hasNoAccess ? "No access" : "Could not log in"}</Typography>
          </AlertTitle>
          <AlertDescription>
            <Typography>
              {hasNoAccess
                ? "Your account is not a user of this app. Ask an administrator to add you with the email of your account."
                : "The login expired or the login service is not available."}
            </Typography>
          </AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-2">
        <Button asChild>
          <a href={getLoginUrl({ next })}>
            <KeyRoundIcon />
            <Typography>Continue with SSO</Typography>
          </a>
        </Button>
        <Button variant="outline" onClick={() => setMethod(LoginMethod.PIN)}>
          <GripIcon />
          <Typography>Continue with PIN</Typography>
        </Button>
        <Button variant="outline" onClick={() => setMethod(LoginMethod.RFID)}>
          <NfcIcon />
          <Typography>Continue with RFID</Typography>
        </Button>
      </div>
      <a
        href={getLoginUrl({ next, isSwitchingAccount: true })}
        className="self-center rounded-sm text-sm text-muted-foreground underline-offset-4 focus-ring hover:underline"
      >
        <Typography>Use another account</Typography>
      </a>
    </div>
  );
}
