import { Body, Controller, HttpCode, HttpStatus, Param, ParseUUIDPipe, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiUuidParam } from '../../common';
import { IsInternal } from '../auth/is-internal.decorator';
import { ApplyValuesDto } from './dto/apply-values.dto';
import { SubmissionsService } from './submissions.service';

@ApiTags('submissions')
@IsInternal()
@Controller('submissions')
export class SubmissionValuesController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Put(':id/values')
  @ApiOperation({ summary: 'Sync the live values and meta of a submission (called by the collab server)' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  applyValues(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ApplyValuesDto): Promise<void> {
    return this.submissionsService.applyChanges(id, dto.values, dto.meta);
  }
}
