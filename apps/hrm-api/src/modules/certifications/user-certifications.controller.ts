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
import { ApiUuidParam, PaginationQueryDto } from '../../common';
import type { PaginatedResponse } from '../../common';
import { CurrentUser } from '../auth/current-user.decorator';
import type { IamIdentity } from '../sessions/sessions.types';
import { CertificationsService } from './certifications.service';
import type { CertificationWithValidity } from './certifications.types';
import { CertificationReasonDto } from './dto/certification-reason.dto';
import { CreateCertificationDto } from './dto/create-certification.dto';
import { UpdateCertificationDto } from './dto/update-certification.dto';

@ApiTags('certifications')
@ApiUuidParam('departmentId')
@ApiUuidParam('userId')
@Controller('departments/:departmentId/users/:userId/certifications')
export class UserCertificationsController {
  constructor(private readonly certificationsService: CertificationsService) {}

  @Get()
  @ApiOperation({ summary: 'List the certifications of a user' })
  list(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponse<CertificationWithValidity>> {
    return this.certificationsService.listByUser({ departmentId, userId }, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a certification' })
  @ApiUuidParam()
  get(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.get({ departmentId, userId }, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a draft certification' })
  create(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: CreateCertificationDto,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.create({ departmentId, userId }, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a draft certification' })
  @ApiUuidParam()
  update(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCertificationDto,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.update({ departmentId, userId }, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a draft certification' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.certificationsService.remove({ departmentId, userId }, id);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Draft to pending' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.OK)
  submit(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() { email }: IamIdentity,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.submit({ departmentId, userId }, id, email);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Pending to approved' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.OK)
  approve(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() { email }: IamIdentity,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.approve({ departmentId, userId }, id, email);
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Pending to rejected' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.OK)
  reject(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() { email }: IamIdentity,
    @Body() { reason }: CertificationReasonDto,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.reject({ departmentId, userId }, id, email, reason);
  }

  @Post(':id/reopen')
  @ApiOperation({ summary: 'Rejected to draft' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.OK)
  reopen(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.reopen({ departmentId, userId }, id);
  }

  @Post(':id/revoke')
  @ApiOperation({ summary: 'Revoke an approved certification for good' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.OK)
  revoke(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() { email }: IamIdentity,
    @Body() { reason }: CertificationReasonDto,
  ): Promise<CertificationWithValidity> {
    return this.certificationsService.revoke({ departmentId, userId }, id, email, reason);
  }
}
