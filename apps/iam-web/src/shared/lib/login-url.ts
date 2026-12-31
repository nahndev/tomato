const ACCOUNT_CLIENT_ID = "iam-web";
/** The redirect URIs of the client, registered by the seed of `iam-api`. */
const RETURN_PATHS = ["/account", "/admin/accounts", "/admin/clients"];

/** Starts a login that comes back to `pathname`. It opens the IAM session only: no code, no token. */
export function getLoginUrl(origin: string, pathname: string) {
  const returnPath = RETURN_PATHS.includes(pathname) ? pathname : "/account";
  const params = new URLSearchParams({
    client_id: ACCOUNT_CLIENT_ID,
    response_type: "none",
    scope: "openid",
    redirect_uri: `${origin}${returnPath}`,
  });
  return `/oauth/authorize?${params}`;
}

export function startLogin() {
  window.location.assign(getLoginUrl(window.location.origin, window.location.pathname));
}
