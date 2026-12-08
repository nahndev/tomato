import { Module } from '@nestjs/common';
import { DepartmentsModule } from '../departments/departments.module';
import { TodoTagsController } from './todo-tags.controller';
import { TodoTagsRepository } from './todo-tags.repository';
import { TodoTagsService } from './todo-tags.service';
import { TodosController } from './todos.controller';
import { TodosRepository } from './todos.repository';
import { TodosService } from './todos.service';

@Module({
  imports: [DepartmentsModule],
  controllers: [TodosController, TodoTagsController],
  providers: [TodosService, TodosRepository, TodoTagsService, TodoTagsRepository],
})
export class TodosModule {}
