import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AccountRole, AccountStatus } from '@tomato/constants';
import {
  PrismaErrorCode,
  generateSecret,
  hashPassword,
  hashSecret,
  isPasswordMatching,
  isPrismaError,
} from '../../common';
import type { PaginatedResponse } from '../../common';
import type { Env } from '../../config.schema';
import { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import { PASSWORD_LINK_MAX_AGE_MS } from './accounts.constants';
import { AccountsRepository } from './accounts.repository';
import type { PasswordLink, SafeAccount } from './accounts.types';
import type { CreateAccountDto } from './dto/create-account.dto';
import type { ListAccountsQueryDto } from './dto/list-accounts-query.dto';
import type { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AccountsService {
  private readonly issuer: string;
  // Checked when there is no password, so an unknown email takes as long as a wrong password.
  private readonly decoyHash = hashPassword(generateSecret());

  constructor(
    private readonly repository: AccountsRepository,
    private readonly payloads: OauthPayloadsRepository,
    config: ConfigService<Env, true>,
  ) {
    this.issuer = config.get('IAM_ISSUER', { infer: true });
  }

  async list({ search = '', page, pageSize }: ListAccountsQueryDto): Promise<PaginatedResponse<SafeAccount>> {
    const { items, total } = await this.repository.findPage(search, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  async get(id: string): Promise<SafeAccount> {
    const account = await this.repository.findById(id);
    if (!account) throw new NotFoundException();
    return account;
  }

  async findActive(id: string): Promise<SafeAccount | null> {
    const account = await this.repository.findById(id);
    return account?.status === AccountStatus.ACTIVE ? account : null;
  }

  async create({ email, role }: CreateAccountDto): Promise<SafeAccount> {
    try {
      return await this.repository.create({ email, role });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) throw new ConflictException();
      throw error;
    }
  }

  async update(id: string, { status, role }: UpdateAccountDto, actorId: string): Promise<SafeAccount> {
    // Admins cannot lock themselves out, so one always remains.
    const isLosingAccess = status === AccountStatus.DISABLED || role === AccountRole.MEMBER;
    if (id === actorId && isLosingAccess) throw new ForbiddenException();
    await this.get(id);
    const account = await this.repository.update(id, { status, role });
    if (account.status === AccountStatus.DISABLED) await this.payloads.deleteAllOfAccount(id);
    return account;
  }

  /** The id of the active account with these credentials; null whatever is wrong. */
  async authenticate(email: string, password: string): Promise<string | null> {
    const account = await this.repository.findWithPassword({ email });
    const isMatching = await isPasswordMatching(account?.passwordHash ?? (await this.decoyHash), password);
    if (!account?.passwordHash || !isMatching || account.status !== AccountStatus.ACTIVE) return null;
    return account.id;
  }

  /** Keeps the session that made the change, and logs out the others. */
  async changePassword(id: string, password: string, sessionUid: string): Promise<void> {
    await this.repository.savePassword(id, await hashPassword(password));
    await this.payloads.deleteOtherSessions(id, sessionUid);
  }

  async createPasswordLink(id: string): Promise<PasswordLink> {
    await this.get(id);
    const token = generateSecret();
    const expiresAt = new Date(Date.now() + PASSWORD_LINK_MAX_AGE_MS);
    await this.repository.createToken(id, hashSecret(token), expiresAt);
    // In the fragment, which browsers send to no server.
    return { url: `${this.issuer}/set-password#token=${token}`, expiresAt };
  }

  async redeemPasswordLink(token: string, password: string): Promise<void> {
    const accountId = await this.repository.takeToken(hashSecret(token));
    if (!accountId) throw new NotFoundException();
    await this.repository.savePassword(accountId, await hashPassword(password));
    await this.payloads.deleteAllOfAccount(accountId);
  }
}
