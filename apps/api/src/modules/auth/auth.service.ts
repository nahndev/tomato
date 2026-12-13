import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import type { UserSetting, UserWithRelations } from '../users/users.types';
import type { SessionPayload, SessionUser } from './auth.types';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string): Promise<{ token: string; user: UserWithRelations }> {
    const user = await this.usersService.getByEmail(email);
    const payload: SessionPayload = { sub: user.id, departmentId: user.departmentId };
    return { token: await this.jwtService.signAsync(payload), user };
  }

  me({ userId, departmentId }: SessionUser): Promise<UserWithRelations> {
    return this.usersService.get(departmentId, userId);
  }

  saveSetting({ userId, departmentId }: SessionUser, setting: UserSetting): Promise<UserWithRelations> {
    return this.usersService.saveSetting(departmentId, userId, setting);
  }
}
