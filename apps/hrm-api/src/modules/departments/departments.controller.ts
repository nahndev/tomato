import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiUuidParam, ListQueryDto } from '../../common';
import type { PaginatedResponse } from '../../common';
import type { Department } from '../../generated/prisma/client';
import { DepartmentsService } from './departments.service';

@ApiTags('departments')
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  @ApiOperation({ summary: 'List the synced departments, the deleted ones last' })
  list(@Query() query: ListQueryDto): Promise<PaginatedResponse<Department>> {
    return this.departmentsService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a department' })
  @ApiUuidParam()
  get(@Param('id', ParseUUIDPipe) id: string): Promise<Department> {
    return this.departmentsService.get(id);
  }
}
