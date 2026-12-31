import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiUuidParam } from '../../common';
import { OrderQuestionsDto } from './dto/order-questions.dto';
import { QuestionDto } from './dto/question.dto';
import { QuestionsService } from './questions.service';
import type { QuestionEntity } from './questions.types';

@ApiTags('test-kits')
@ApiUuidParam('testKitId')
@Controller('test-kits/:testKitId/questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get()
  @ApiOperation({ summary: 'List every question of a test kit, in order, with its correct answer' })
  list(@Param('testKitId', ParseUUIDPipe) testKitId: string): Promise<QuestionEntity[]> {
    return this.questionsService.list(testKitId);
  }

  @Post()
  @ApiOperation({ summary: 'Add a question at the end of a test kit' })
  create(@Param('testKitId', ParseUUIDPipe) testKitId: string, @Body() dto: QuestionDto): Promise<QuestionEntity> {
    return this.questionsService.create(testKitId, dto);
  }

  @Put('order')
  @ApiOperation({ summary: 'Reorder the questions of a test kit' })
  @HttpCode(HttpStatus.NO_CONTENT)
  reorder(@Param('testKitId', ParseUUIDPipe) testKitId: string, @Body() dto: OrderQuestionsDto): Promise<void> {
    return this.questionsService.reorder(testKitId, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Replace a question' })
  @ApiUuidParam()
  update(
    @Param('testKitId', ParseUUIDPipe) testKitId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: QuestionDto,
  ): Promise<QuestionEntity> {
    return this.questionsService.update(testKitId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a question' })
  @ApiUuidParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('testKitId', ParseUUIDPipe) testKitId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.questionsService.remove(testKitId, id);
  }
}
