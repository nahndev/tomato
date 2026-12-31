import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiUuidParam, ListQueryDto } from '../../common';
import type { PaginatedResponse } from '../../common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import type { UserWithJobs } from './users.types';

@ApiTags('users')
@ApiUuidParam('departmentId')
@Controller('departments/:departmentId/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'List users of a department' })
  list(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query() query: ListQueryDto,
  ): Promise<PaginatedResponse<UserWithJobs>> {
    return this.usersService.list(departmentId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user' })
  @ApiUuidParam()
  get(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserWithJobs> {
    return this.usersService.get(departmentId, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a user in a department' })
  create(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Body() dto: CreateUserDto,
  ): Promise<UserWithJobs> {
    return this.usersService.create(departmentId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user' })
  @ApiUuidParam()
  update(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<UserWithJobs> {
    return this.usersService.update(departmentId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.usersService.remove(departmentId, id);
  }
}
