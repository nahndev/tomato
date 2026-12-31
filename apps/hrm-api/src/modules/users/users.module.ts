import { Module } from '@nestjs/common';
import { DepartmentsModule } from '../departments/departments.module';
import { JobsModule } from '../jobs/jobs.module';
import { UsersController } from './users.controller';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

@Module({
  imports: [DepartmentsModule, JobsModule],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
  exports: [UsersService],
})
export class UsersModule {}
