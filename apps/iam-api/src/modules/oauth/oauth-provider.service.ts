import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NextFunction, Request, Response } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { Provider, errors } from 'oidc-provider';
import type { Configuration, KoaContextWithOIDC } from 'oidc-provider';
import { ErrorCode, GLOBAL_PREFIX, hashSecret } from '../../common';
import type { Env } from '../../config.schema';
import { AccountsService } from '../accounts/accounts.service';
import { ClientsRepository } from '../clients/clients.repository';
import { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import { ClientAdapter, PayloadAdapter } from './oauth-adapters';
import {
  CLEARED_COOKIE_EXPIRES,
  OAUTH_PATHS,
  OauthCookie,
  OauthResponseType,
  OauthTtl,
  SESSION_COOKIE_MAX_AGE_MS,
  SESSION_COOKIE_PATTERN,
  SESSION_EXTEND_INTERVAL,
} from './oauth.constants';
import type { ProviderSession } from './oauth.types';

@Injectable()
export class OauthProviderService {
  private readonly logger = new Logger(OauthProviderService.name);
  private readonly issuer: string;
  private readonly provider: Provider;

  constructor(
    private readonly accountsService: AccountsService,
    private readonly payloads: OauthPayloadsRepository,
    private readonly clients: ClientsRepository,
    private readonly config: ConfigService<Env, true>,
  ) {
    this.issuer = config.get('IAM_ISSUER', { infer: true });
    this.provider = new Provider(this.issuer, this.createConfiguration());
    this.provider.proxy = true;
    this.provider.Client.prototype.compareClientSecret = function (secret: string) {
      return timingSafeEqual(Buffer.from(hashSecret(secret)), Buffer.from(this.clientSecret ?? hashSecret('')));
    };
    this.provider.use(async (ctx, next) => {
      await next();
      this.keepSessionCookies(ctx);
      const refreshed = ctx.status === 200 ? ctx.oidc?.entities.RotatedRefreshToken : undefined;
      if (refreshed?.sessionUid) await this.extendSession(refreshed.sessionUid, refreshed.grantId);
    });
    this.provider.on('server_error', (_ctx, error) => this.logger.error(error));
  }

  /** Serves the OAuth2 paths; must run before the body parsers. */
  createMiddleware() {
    const handle = this.provider.callback();
    const { protocol, host } = new URL(this.issuer);
    return (request: Request, response: Response, next: NextFunction) => {
      // The provider builds its URLs and `secure` cookies from these: only trust the issuer.
      request.headers['x-forwarded-proto'] = protocol.replace(':', '');
      request.headers['x-forwarded-host'] = host;
      if (OAUTH_PATHS.some((path) => request.path.startsWith(path))) return void handle(request, response);
      next();
    };
  }

  async findSession(request: Request, response: Response): Promise<ProviderSession | null> {
    const session = await this.provider.Session.get(this.provider.createContext(request, response));
    return session.accountId ? { accountId: session.accountId, uid: session.uid, exp: session.exp } : null;
  }

  /** Counts a request of `iam-web` as a use of the session. */
  async touchSession({ uid, exp }: ProviderSession): Promise<void> {
    const extendedAt = exp - OauthTtl.SESSION;
    if (Date.now() / 1000 - extendedAt >= SESSION_EXTEND_INTERVAL) await this.extendSession(uid);
  }

  /** Throws when the browser has no login in progress. */
  async assertLoginInteraction(request: Request, response: Response): Promise<void> {
    try {
      const { uid, prompt } = await this.provider.interactionDetails(request, response);
      if (uid !== request.params.uid || prompt.name !== 'login') throw new NotFoundException();
    } catch (error) {
      if (error instanceof errors.SessionNotFound) throw new NotFoundException();
      throw error;
    }
  }

  /** Returns the URL that resumes the authorization request. */
  finishLogin(request: Request, response: Response, accountId: string): Promise<string> {
    return this.provider.interactionResult(
      request,
      response,
      { login: { accountId, remember: true } },
      { mergeWithLastSubmission: false },
    );
  }

  // Never throws: the old refresh token is already used, so the client must get the new one.
  private async extendSession(uid: string, grantId: string | null = null): Promise<void> {
    try {
      await this.payloads.extendSession(uid, grantId, new Date(Date.now() + OauthTtl.SESSION * 1000));
    } catch (error) {
      this.logger.error(error);
    }
  }

  // The provider expires them with the session, but a refresh by an app extends only the stored one.
  private keepSessionCookies(ctx: Pick<KoaContextWithOIDC, 'response' | 'set'>): void {
    const cookies = [ctx.response.get('set-cookie') as string | string[]].flat().filter(Boolean);
    if (!cookies.length) return;
    const expires = `expires=${new Date(Date.now() + SESSION_COOKIE_MAX_AGE_MS).toUTCString()}`;
    ctx.set(
      'set-cookie',
      cookies.map((cookie) =>
        SESSION_COOKIE_PATTERN.test(cookie) && !cookie.includes(CLEARED_COOKIE_EXPIRES)
          ? cookie.replace(/expires=[^;]+/, expires)
          : cookie,
      ),
    );
  }

  private createConfiguration(): Configuration {
    return {
      adapter: (model) =>
        model === 'Client' ? new ClientAdapter(this.clients) : new PayloadAdapter(model, this.payloads),
      jwks: { keys: this.config.get('IAM_SIGNING_KEYS', { infer: true }) },
      cookies: {
        keys: this.config.get('IAM_COOKIE_KEYS', { infer: true }),
        names: {
          session: OauthCookie.SESSION,
          interaction: OauthCookie.INTERACTION,
          resume: OauthCookie.RESUME,
        },
      },
      routes: {
        authorization: '/oauth/authorize',
        token: '/oauth/token',
        userinfo: '/oauth/userinfo',
        revocation: '/oauth/revoke',
        end_session: '/oauth/logout',
        jwks: '/oauth/jwks',
      },
      // The interaction cookie is limited to this path, so two tabs can log in at once.
      interactions: { url: (_ctx, { uid }) => `/${GLOBAL_PREFIX}/interactions/${uid}` },
      responseTypes: [OauthResponseType.CODE, OauthResponseType.NONE],
      clientAuthMethods: ['client_secret_basic', 'none'],
      pkce: { required: () => true },
      // Browser clients call the token endpoint themselves, from the origins they registered.
      clientBasedCORS: (_ctx, origin, client) =>
        client.clientAuthMethod === 'none' && (client.redirectUris ?? []).some((uri) => new URL(uri).origin === origin),
      scopes: ['openid'],
      claims: { openid: ['sub'], email: ['email', 'email_verified'] },
      // Puts the email in the ID token, which saves clients a userinfo call.
      conformIdTokenClaims: false,
      findAccount: async (_ctx, id) => {
        const account = await this.accountsService.findActive(id);
        if (!account) return undefined;
        return {
          accountId: account.id,
          claims: () => ({ sub: account.id, email: account.email, email_verified: true }),
        };
      },
      loadExistingGrant: (ctx) => this.grantRequestedScopes(ctx),
      issueRefreshToken: (_ctx, client) => client.grantTypeAllowed('refresh_token'),
      expiresWithSession: () => true,
      rotateRefreshToken: true,
      ttl: {
        AccessToken: OauthTtl.ACCESS_TOKEN,
        AuthorizationCode: OauthTtl.AUTHORIZATION_CODE,
        IdToken: OauthTtl.ACCESS_TOKEN,
        Interaction: OauthTtl.INTERACTION,
        RefreshToken: OauthTtl.SESSION,
        Session: OauthTtl.SESSION,
        Grant: OauthTtl.SESSION,
      },
      features: {
        devInteractions: { enabled: false },
        dPoP: { enabled: false },
        pushedAuthorizationRequests: { enabled: false },
        revocation: { enabled: true, allowedPolicy: (_ctx, client, token) => token.clientId === client.clientId },
        rpInitiatedLogout: {
          enabled: true,
          logoutSource: (ctx, form) => this.renderLogout(ctx, form),
          postLogoutSuccessSource: (ctx) => ctx.redirect(this.issuer),
        },
      },
      renderError: (ctx, { error }) => {
        ctx.type = 'json';
        ctx.body = { error: { code: ErrorCode.VALIDATION_FAILED, details: { oauth: error } } };
      },
    };
  }

  // Every client is ours, so there is no consent page.
  private async grantRequestedScopes(ctx: KoaContextWithOIDC) {
    const { client, session, params } = ctx.oidc;
    if (!client || !session?.accountId) return undefined;
    const grantId = session.grantIdFor(client.clientId);
    const previous = grantId ? await this.provider.Grant.find(grantId) : undefined;
    const grant =
      previous?.accountId === session.accountId
        ? previous
        : new this.provider.Grant({ clientId: client.clientId, accountId: session.accountId });
    grant.addOIDCScope(String(params?.scope ?? ''));
    // Also when nothing changed: it must live as long as the session.
    await grant.save();
    return grant;
  }

  // A valid `id_token_hint` proves that one of our clients asks; other requests need a click.
  private renderLogout(ctx: KoaContextWithOIDC, form: string) {
    const isTrusted = Boolean(ctx.oidc.entities.IdTokenHint);
    const submit = isTrusted
      ? '<script>document.getElementById("logout").click()</script>'
      : '';
    ctx.body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Log out</title></head><body>${form}<button id="logout" type="submit" form="op.logoutForm" name="logout" value="yes">Log out</button>${submit}</body></html>`;
  }
}
