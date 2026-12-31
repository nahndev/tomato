import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsAdmin } from '../auth/is-admin.decorator';
import { ClientsService } from './clients.service';
import type { Client, ClientSecret, CreatedClient } from './clients.types';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@ApiTags('clients')
@IsAdmin()
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'List the OAuth2 clients' })
  list(): Promise<Client[]> {
    return this.clientsService.list();
  }

  @Post()
  @ApiOperation({ summary: 'Register a client; its secret is returned only once' })
  create(@Body() dto: CreateClientDto): Promise<CreatedClient> {
    return this.clientsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Change the name or redirect URIs' })
  update(@Param('id') id: string, @Body() dto: UpdateClientDto): Promise<Client> {
    return this.clientsService.update(id, dto);
  }

  @Post(':id/secrets')
  @ApiOperation({ summary: 'Replace the secret of a confidential client' })
  renewSecret(@Param('id') id: string): Promise<ClientSecret> {
    return this.clientsService.renewSecret(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a client and its tokens' })
  remove(@Param('id') id: string): Promise<void> {
    return this.clientsService.remove(id);
  }
}
