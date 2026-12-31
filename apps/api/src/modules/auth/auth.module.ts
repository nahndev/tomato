import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { SessionsModule } from '../sessions/sessions.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { InternalStrategy } from './internal.strategy';
import { SessionAuthGuard } from './session-auth.guard';
import { SessionStrategy } from './session.strategy';

@Module({
  imports: [UsersModule, SessionsModule, PassportModule],
  controllers: [AuthController],
  providers: [AuthService, SessionStrategy, InternalStrategy, { provide: APP_GUARD, useClass: SessionAuthGuard }],
})
export class AuthModule {}
