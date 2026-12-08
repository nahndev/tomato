import { NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it } from 'vitest';
import type { UsersService } from '../users/users.service';
import type { UserWithRelations } from '../users/users.types';
import { AuthService } from './auth.service';
import type { SessionPayload } from './auth.types';

const SECRET = 'a-test-secret-of-at-least-32-chars!!';
const USER = { id: 'user-1', departmentId: 'department-1', email: 'ada@tomato.dev' } as UserWithRelations;

class FakeUsersService {
  async getByEmail(email: string) {
    if (email.toLowerCase() !== USER.email) throw new NotFoundException();
    return USER;
  }
  async get(departmentId: string, id: string) {
    if (departmentId !== USER.departmentId || id !== USER.id) throw new NotFoundException();
    return USER;
  }
}

describe('AuthService', () => {
  const jwtService = new JwtService({ secret: SECRET });
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService(new FakeUsersService() as unknown as UsersService, jwtService);
  });

  it('logs in by email and signs the user into the token', async () => {
    const { token, user } = await service.login('Ada@tomato.dev');
    expect(user).toBe(USER);
    expect(await jwtService.verifyAsync<SessionPayload>(token)).toMatchObject({
      sub: USER.id,
      departmentId: USER.departmentId,
    });
  });

  it('rejects an unknown email', async () => {
    await expect(service.login('nobody@tomato.dev')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('reads the connected user back from the session', async () => {
    expect(await service.me({ userId: USER.id, departmentId: USER.departmentId })).toBe(USER);
  });
});
