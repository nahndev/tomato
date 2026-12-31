import { PartialType } from '@nestjs/swagger';
import { CreateTestKitDto } from './create-test-kit.dto';

export class UpdateTestKitDto extends PartialType(CreateTestKitDto, { skipNullProperties: false }) {}
