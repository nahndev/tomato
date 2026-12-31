import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { PaginatedResponse } from '../../common';
import type { CurrentSession } from '../auth/auth.types';
import { CurrentAccount } from '../auth/current-account.decorator';
import { IsAdmin } from '../auth/is-admin.decorator';
import { AccountsService } from './accounts.service';
import type { PasswordLink, SafeAccount } from './accounts.types';
import { CreateAccountDto } from './dto/create-account.dto';
import { ListAccountsQueryDto } from './dto/list-accounts-query.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

const ID_PARAM = { name: 'id', format: 'uuid' };

@ApiTags('accounts')
@IsAdmin()
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  @ApiOperation({ summary: 'List or search accounts' })
  list(@Query() query: ListAccountsQueryDto): Promise<PaginatedResponse<SafeAccount>> {
    return this.accountsService.list(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create an account, without a password yet' })
  create(@Body() dto: CreateAccountDto): Promise<SafeAccount> {
    return this.accountsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Enable, disable or change the role of an account' })
  @ApiParam(ID_PARAM)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAccountDto,
    @CurrentAccount() { account }: CurrentSession,
  ): Promise<SafeAccount> {
    return this.accountsService.update(id, dto, account.id);
  }

  @Post(':id/password-links')
  @ApiOperation({ summary: 'Issue a one-time link to set the password; it replaces the previous link' })
  @ApiParam(ID_PARAM)
  createPasswordLink(@Param('id', ParseUUIDPipe) id: string): Promise<PasswordLink> {
    return this.accountsService.createPasswordLink(id);
  }
}
