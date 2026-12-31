import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMinSize, IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { IsUndefinable, Trim } from '../../../common';
import { CLIENT_NAME_MAX_LENGTH, ClientType } from '../clients.constants';
import { IsClientUris } from './is-client-uris.decorator';

export class CreateClientDto {
  @ApiProperty()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(CLIENT_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: ClientType, description: 'Cannot be changed later' })
  @IsIn(Object.values(ClientType))
  type!: ClientType;

  @ApiProperty({ type: [String], description: 'Compared exactly; https, or http on localhost' })
  @IsClientUris()
  @ArrayMinSize(1)
  redirectUris!: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsUndefinable()
  @IsClientUris()
  postLogoutRedirectUris?: string[];
}
