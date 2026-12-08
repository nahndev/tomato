import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsPublic } from '../auth/is-public.decorator';
import { HealthService } from './health.service';

@ApiTags('health')
@IsPublic()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check service health' })
  check() {
    return this.healthService.check();
  }
}
