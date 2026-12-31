import { PartialType } from '@nestjs/swagger';
import { CreateCertificationTypeDto } from './create-certification-type.dto';

export class UpdateCertificationTypeDto extends PartialType(CreateCertificationTypeDto, { skipNullProperties: false }) {}
