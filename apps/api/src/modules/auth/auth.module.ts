import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import type { Env } from '../../config';
import { UsersModule } from '../users/users.module';
import { SESSION_MAX_AGE_MS } from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { InternalStrategy } from './internal.strategy';
import { SessionAuthGuard } from './session-auth.guard';
import { SessionStrategy } from './session.strategy';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        secret: config.get('AUTH_SECRET', { infer: true }),
        signOptions: { expiresIn: SESSION_MAX_AGE_MS / 1000 },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, SessionStrategy, InternalStrategy, { provide: APP_GUARD, useClass: SessionAuthGuard }],
})
export class AuthModule {}
