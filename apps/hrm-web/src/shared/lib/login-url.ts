interface LoginUrlOptions {
  next?: string;
  isSwitchingAccount?: boolean;
}

/** Opened by the browser itself: it redirects to IAM, which asks for the password only without a session. */
export function getLoginUrl({ next, isSwitchingAccount }: LoginUrlOptions = {}): string {
  const params = new URLSearchParams();
  if (next) params.set("next", next);
  if (isSwitchingAccount) params.set("switchAccount", "true");
  return `/rest/auth/login?${params}`;
}
