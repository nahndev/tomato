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
import type { CertificationType } from '../../generated/prisma/client';
import { CertificationTypesService } from './certification-types.service';
import { CreateCertificationTypeDto } from './dto/create-certification-type.dto';
import { UpdateCertificationTypeDto } from './dto/update-certification-type.dto';

@ApiTags('certification-types')
@ApiUuidParam('departmentId')
@Controller('departments/:departmentId/certification-types')
export class CertificationTypesController {
  constructor(private readonly certificationTypesService: CertificationTypesService) {}

  @Get()
  @ApiOperation({ summary: 'List the certification types of a department' })
  list(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query() query: ListQueryDto,
  ): Promise<PaginatedResponse<CertificationType>> {
    return this.certificationTypesService.list(departmentId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a certification type' })
  @ApiUuidParam()
  get(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CertificationType> {
    return this.certificationTypesService.get(departmentId, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a certification type in a department' })
  create(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Body() dto: CreateCertificationTypeDto,
  ): Promise<CertificationType> {
    return this.certificationTypesService.create(departmentId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a certification type' })
  @ApiUuidParam()
  update(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCertificationTypeDto,
  ): Promise<CertificationType> {
    return this.certificationTypesService.update(departmentId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a certification type that is not in use' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.certificationTypesService.remove(departmentId, id);
  }
}
