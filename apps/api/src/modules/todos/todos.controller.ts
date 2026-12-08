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
import { ApiUuidParam } from '../../common';
import type { PaginatedResponse } from '../../common';
import type { Todo } from '../../generated/prisma/client';
import type { SessionUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreateTodoDto } from './dto/create-todo.dto';
import { ListTodoHistoryQueryDto } from './dto/list-todo-history-query.dto';
import { ListTodosQueryDto } from './dto/list-todos-query.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodosService } from './todos.service';

@ApiTags('todos')
@ApiUuidParam('departmentId')
@Controller('departments/:departmentId/todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  @ApiOperation({
    summary: 'List todos of a department, of every user or of `ownerId`',
    description: 'Sorted by start time (none last), then creation time.',
  })
  list(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query() query: ListTodosQueryDto,
  ): Promise<Todo[]> {
    return this.todosService.list(departmentId, query);
  }

  @Get('history')
  @ApiOperation({ summary: 'List completed todos of a department (or of `ownerId`), latest completion first' })
  history(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query() query: ListTodoHistoryQueryDto,
  ): Promise<PaginatedResponse<Todo>> {
    return this.todosService.history(departmentId, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a todo of the current user in their department' })
  create(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @CurrentUser() user: SessionUser,
    @Body() dto: CreateTodoDto,
  ): Promise<Todo> {
    return this.todosService.create(departmentId, user, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit, complete or reopen a todo' })
  @ApiUuidParam()
  update(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTodoDto,
  ): Promise<Todo> {
    return this.todosService.update(departmentId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a todo' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.todosService.remove(departmentId, id);
  }
}
