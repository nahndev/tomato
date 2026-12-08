import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiUuidParam } from '../../common';
import type { TodoTag } from '../../generated/prisma/client';
import { CreateTodoTagDto } from './dto/create-todo-tag.dto';
import { UpdateTodoTagDto } from './dto/update-todo-tag.dto';
import { TodoTagsService } from './todo-tags.service';

@ApiTags('todos')
@ApiUuidParam('departmentId')
@Controller('departments/:departmentId/todo-tags')
export class TodoTagsController {
  constructor(private readonly todoTagsService: TodoTagsService) {}

  @Get()
  @ApiOperation({ summary: 'List the todo tags of a department, by name' })
  list(@Param('departmentId', ParseUUIDPipe) departmentId: string): Promise<TodoTag[]> {
    return this.todoTagsService.list(departmentId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a todo tag; `409` when the department already has that name' })
  create(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Body() dto: CreateTodoTagDto,
  ): Promise<TodoTag> {
    return this.todoTagsService.create(departmentId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a todo tag or change its color; `409` when the new name is taken' })
  @ApiUuidParam()
  update(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTodoTagDto,
  ): Promise<TodoTag> {
    return this.todoTagsService.update(departmentId, id, dto);
  }
}
