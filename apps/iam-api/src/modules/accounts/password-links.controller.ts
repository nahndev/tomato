import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsPublic } from '../auth/is-public.decorator';
import { AccountsService } from './accounts.service';
import { RedeemPasswordLinkDto } from './dto/redeem-password-link.dto';

@ApiTags('password-links')
@IsPublic()
@Controller('password-links')
export class PasswordLinksController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post('redeem')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Set the password with a one-time link; logs the account out everywhere' })
  redeem(@Body() { token, password }: RedeemPasswordLinkDto): Promise<void> {
    return this.accountsService.redeemPasswordLink(token, password);
  }
}
