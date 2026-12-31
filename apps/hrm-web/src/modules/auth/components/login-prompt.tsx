import { FormHeading } from "@/shared/components/form-heading";
import { getLoginUrl } from "@/shared/lib/login-url";
import { Alert, AlertDescription, AlertTitle, Button, Typography } from "@tomato/ui";
import { KeyRoundIcon } from "lucide-react";

interface LoginPromptProps {
  hasError: boolean;
}

export function LoginPrompt({ hasError }: LoginPromptProps) {
  return (
    <div className="flex flex-col gap-4">
      <FormHeading title="Log in to Tomato HRM" description="Use your Tomato account." />
      {hasError && (
        <Alert variant="destructive">
          <AlertTitle>
            <Typography>Could not log in</Typography>
          </AlertTitle>
          <AlertDescription>
            <Typography>The login expired or the login service is not available.</Typography>
          </AlertDescription>
        </Alert>
      )}
      <Button asChild>
        <a href={getLoginUrl()}>
          <KeyRoundIcon />
          <Typography>Continue with SSO</Typography>
        </a>
      </Button>
      <a
        href={getLoginUrl({ isSwitchingAccount: true })}
        className="self-center rounded-sm text-sm text-muted-foreground underline-offset-4 focus-ring hover:underline"
      >
        <Typography>Use another account</Typography>
      </a>
    </div>
  );
}
