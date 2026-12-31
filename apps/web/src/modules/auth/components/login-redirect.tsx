import { Button, Typography } from "@tomato/ui";
import { LoginError } from "../auth.constants";
import { getLoginUrl } from "../services/auth.service";

interface LoginRedirectProps {
  next?: string;
  error?: string;
  isLoggedOut?: boolean;
}

export function LoginRedirect({ next, error, isLoggedOut }: LoginRedirectProps) {
  const hasNoAccess = error === LoginError.NO_ACCESS;

  if (!error && isLoggedOut) {
    return (
      <div className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-card p-6 shadow-card">
        <div className="flex flex-col gap-1">
          <Typography as="h1" className="text-lg font-semibold">
            You are logged out
          </Typography>
          <Typography as="p" className="text-sm text-muted-foreground">
            Your Tomato account may still be logged in to other apps.
          </Typography>
        </div>
        <Button asChild>
          <a href={getLoginUrl({ next })}>
            <Typography>Log in</Typography>
          </a>
        </Button>
        <Button asChild variant="ghost">
          <a href={getLoginUrl({ next, isSwitchingAccount: true })}>
            <Typography>Use another account</Typography>
          </a>
        </Button>
      </div>
    );
  }

  if (!error) {
    return (
      <>
        {/* Not `redirect()`: a prefetch of this page must not start a login. */}
        <meta httpEquiv="refresh" content={`0;url=${getLoginUrl({ next })}`} />
        <Typography as="p" role="status" className="text-sm text-muted-foreground">
          Opening the login page…
        </Typography>
      </>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-card p-6 shadow-card">
      <div className="flex flex-col gap-1">
        <Typography as="h1" className="text-lg font-semibold">
          {hasNoAccess ? "No access" : "Could not log in"}
        </Typography>
        <Typography as="p" role="alert" className="text-sm text-muted-foreground">
          {hasNoAccess
            ? "Your account is not a user of this app. Ask an administrator to add you with the email of your account."
            : "The login expired or the login service is not available."}
        </Typography>
      </div>
      <Button asChild>
        <a href={getLoginUrl({ next, isSwitchingAccount: hasNoAccess })}>
          <Typography>{hasNoAccess ? "Use another account" : "Try again"}</Typography>
        </a>
      </Button>
    </div>
  );
}
