import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { ListQueryDto } from '../../../common';
import { CertificationFilter } from '../certifications.constants';

export class ListCertificationsQueryDto extends ListQueryDto {
  @ApiPropertyOptional({ enum: Object.values(CertificationFilter) })
  @IsOptional()
  @IsIn(Object.values(CertificationFilter))
  status?: CertificationFilter;
}
