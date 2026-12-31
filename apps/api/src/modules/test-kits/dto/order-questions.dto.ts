import { ApiProperty } from '@nestjs/swagger';
import { ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class OrderQuestionsDto {
  @ApiProperty({ type: [String], format: 'uuid', description: 'Every question of the test kit, in the new order' })
  @IsArray()
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  questionIds!: string[];
}
