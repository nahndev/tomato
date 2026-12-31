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
import { CreateTestKitDto } from './dto/create-test-kit.dto';
import { UpdateTestKitDto } from './dto/update-test-kit.dto';
import { TestKitsService } from './test-kits.service';
import type { TestKitEntity } from './test-kits.types';

@ApiTags('test-kits')
@Controller('test-kits')
export class TestKitsController {
  constructor(private readonly testKitsService: TestKitsService) {}

  @Get()
  @ApiOperation({ summary: 'List the test kits, with their number of questions of each type' })
  list(@Query() query: ListQueryDto): Promise<PaginatedResponse<TestKitEntity>> {
    return this.testKitsService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a test kit' })
  @ApiUuidParam()
  get(@Param('id', ParseUUIDPipe) id: string): Promise<TestKitEntity> {
    return this.testKitsService.get(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a test kit' })
  create(@Body() dto: CreateTestKitDto): Promise<TestKitEntity> {
    return this.testKitsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a test kit' })
  @ApiUuidParam()
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTestKitDto): Promise<TestKitEntity> {
    return this.testKitsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a test kit and its questions' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.testKitsService.remove(id);
  }
}
