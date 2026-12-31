import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiUuidParam } from '../../common';
import type { PaginatedResponse } from '../../common';
import { CertificationsService } from './certifications.service';
import type { CertificationWithValidity } from './certifications.types';
import { ListCertificationsQueryDto } from './dto/list-certifications-query.dto';

@ApiTags('certifications')
@ApiUuidParam('departmentId')
@Controller('departments/:departmentId/certifications')
export class DepartmentCertificationsController {
  constructor(private readonly certificationsService: CertificationsService) {}

  @Get()
  @ApiOperation({ summary: 'List the certifications of every user of a department' })
  list(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query() query: ListCertificationsQueryDto,
  ): Promise<PaginatedResponse<CertificationWithValidity>> {
    return this.certificationsService.listByDepartment(departmentId, query);
  }
}
