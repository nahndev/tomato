import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Ip, Param, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { SafeAccount } from '../accounts/accounts.types';
import type { CurrentSession } from '../auth/auth.types';
import { CurrentAccount } from '../auth/current-account.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { MeService } from './me.service';
import type { MySession } from './me.types';

@ApiTags('me')
@Controller('me')
export class MeController {
  constructor(private readonly meService: MeService) {}

  @Get()
  @ApiOperation({ summary: 'The logged-in account' })
  get(@CurrentAccount() { account }: CurrentSession): SafeAccount {
    return account;
  }

  @Put('password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Change the password and log out the other sessions' })
  changePassword(
    @CurrentAccount() current: CurrentSession,
    @Body() dto: ChangePasswordDto,
    @Ip() ip: string,
  ): Promise<void> {
    return this.meService.changePassword(current, dto, ip);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'List the open sessions' })
  listSessions(@CurrentAccount() current: CurrentSession): Promise<MySession[]> {
    return this.meService.listSessions(current);
  }

  @Delete('sessions/current')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Log out' })
  logout(@CurrentAccount() current: CurrentSession): Promise<void> {
    return this.meService.revokeSession(current, current.sessionUid);
  }

  @Delete('sessions/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Log out a session' })
  revokeSession(@CurrentAccount() current: CurrentSession, @Param('id') id: string): Promise<void> {
    return this.meService.revokeSession(current, id);
  }
}
