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
import type { Job } from '../../generated/prisma/client';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';

@ApiTags('jobs')
@ApiUuidParam('departmentId')
@Controller('departments/:departmentId/jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  @ApiOperation({ summary: 'List the jobs of a department' })
  list(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query() query: ListQueryDto,
  ): Promise<PaginatedResponse<Job>> {
    return this.jobsService.list(departmentId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a job' })
  @ApiUuidParam()
  get(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Job> {
    return this.jobsService.get(departmentId, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a job in a department' })
  create(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Body() dto: CreateJobDto,
  ): Promise<Job> {
    return this.jobsService.create(departmentId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a job' })
  @ApiUuidParam()
  update(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateJobDto,
  ): Promise<Job> {
    return this.jobsService.update(departmentId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a job that is not in use' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.jobsService.remove(departmentId, id);
  }
}
