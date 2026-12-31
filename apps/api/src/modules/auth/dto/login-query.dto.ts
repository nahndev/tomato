import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class LoginQueryDto {
  @ApiPropertyOptional({ description: 'Page of the web app to open after the login' })
  @IsOptional()
  @IsString()
  next?: string;

  @ApiPropertyOptional({ enum: ['true'], description: 'Ask for the password again, to use another account' })
  @IsOptional()
  @IsIn(['true'])
  switchAccount?: 'true';

  @ApiPropertyOptional({ enum: ['true'], description: 'Set by the callback when it starts the login again' })
  @IsOptional()
  @IsIn(['true'])
  retry?: 'true';
}
