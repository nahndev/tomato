import { Injectable, Logger, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as oidc from 'openid-client';
import type { Env } from '../../config';
import { IAM_TIMEOUT_SECONDS } from './sessions.constants';
import type { IamIdentity, IamLoginChecks, IamLoginOptions, IamTokens } from './sessions.types';

@Injectable()
export class IamClient {
  private readonly logger = new Logger(IamClient.name);
  private readonly issuer: URL;
  private readonly webUrl: string;
  readonly redirectUri: URL;
  private configuration?: Promise<oidc.Configuration>;

  constructor(private readonly config: ConfigService<Env, true>) {
    this.issuer = new URL(config.get('IAM_ISSUER', { infer: true }));
    this.webUrl = config.get('WEB_URL', { infer: true });
    this.redirectUri = new URL('/rest/core/auth/callback', this.webUrl);
  }

  async startLogin({ isSwitchingAccount, statePrefix = '' }: IamLoginOptions): Promise<IamLoginChecks & { url: string }> {
    const configuration = await this.getConfiguration();
    const checks = {
      state: `${statePrefix}${oidc.randomState()}`,
      nonce: oidc.randomNonce(),
      codeVerifier: oidc.randomPKCECodeVerifier(),
    };
    const url = oidc.buildAuthorizationUrl(configuration, {
      redirect_uri: this.redirectUri.href,
      scope: 'openid email',
      state: checks.state,
      nonce: checks.nonce,
      code_challenge: await oidc.calculatePKCECodeChallenge(checks.codeVerifier),
      code_challenge_method: 'S256',
      ...(isSwitchingAccount && { prompt: 'login' }),
    });
    return { ...checks, url: url.href };
  }

  /** `search` is the query IAM sent to the callback. */
  async finishLogin(
    search: string,
    { state, nonce, codeVerifier }: IamLoginChecks,
  ): Promise<{ identity: IamIdentity; tokens: IamTokens }> {
    const response = await oidc.authorizationCodeGrant(
      await this.getConfiguration(),
      new URL(search, this.redirectUri),
      { expectedState: state, expectedNonce: nonce, pkceCodeVerifier: codeVerifier, idTokenExpected: true },
    );
    const claims = response.claims();
    if (!claims || typeof claims.email !== 'string' || claims.email_verified !== true) {
      throw new UnauthorizedException();
    }
    return { identity: { accountId: claims.sub, email: claims.email }, tokens: this.toTokens(response) };
  }

  /** Null when IAM ended the session. */
  async refresh({ refreshToken, idToken }: Pick<IamTokens, 'refreshToken' | 'idToken'>): Promise<IamTokens | null> {
    const configuration = await this.getConfiguration();
    try {
      return this.toTokens(await oidc.refreshTokenGrant(configuration, refreshToken), idToken);
    } catch (error) {
      if (error instanceof oidc.ResponseBodyError && error.error === 'invalid_grant') return null;
      this.logger.error(error);
      throw new ServiceUnavailableException();
    }
  }

  async getLogoutUrl(idToken: string): Promise<string> {
    return oidc.buildEndSessionUrl(await this.getConfiguration(), {
      id_token_hint: idToken,
      post_logout_redirect_uri: new URL('/', this.webUrl).href,
    }).href;
  }

  private toTokens(
    response: oidc.TokenEndpointResponse & oidc.TokenEndpointResponseHelpers,
    previousIdToken?: string,
  ): IamTokens {
    const idToken = response.id_token ?? previousIdToken;
    if (!response.refresh_token || !idToken) throw new UnauthorizedException();
    return {
      refreshToken: response.refresh_token,
      idToken,
      accessExpiresAt: new Date(Date.now() + (response.expiresIn() ?? 0) * 1000),
    };
  }

  // Read on first use, so the api starts without IAM.
  private getConfiguration(): Promise<oidc.Configuration> {
    this.configuration ??= oidc
      .discovery(
        this.issuer,
        this.config.get('IAM_CLIENT_ID', { infer: true }),
        undefined,
        oidc.ClientSecretBasic(this.config.get('IAM_CLIENT_SECRET', { infer: true })),
        {
          timeout: IAM_TIMEOUT_SECONDS,
          execute: this.issuer.protocol === 'http:' ? [oidc.allowInsecureRequests] : [],
        },
      )
      .catch((error: unknown) => {
        this.configuration = undefined;
        this.logger.error(error);
        throw new ServiceUnavailableException();
      });
    return this.configuration;
  }
}
