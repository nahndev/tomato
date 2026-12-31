import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, ValidateNested } from 'class-validator';
import { USER_PIN_MAX_COUNT } from '../users.constants';
import { UserSettingPinDto } from './user-setting-pin.dto';

export class UserSettingDto {
  @ApiProperty({ type: [UserSettingPinDto], maxItems: USER_PIN_MAX_COUNT })
  @IsArray()
  @ArrayMaxSize(USER_PIN_MAX_COUNT)
  @ArrayUnique((pin: UserSettingPinDto) => pin.link)
  @ValidateNested({ each: true })
  @Type(() => UserSettingPinDto)
  pins!: UserSettingPinDto[];
}
