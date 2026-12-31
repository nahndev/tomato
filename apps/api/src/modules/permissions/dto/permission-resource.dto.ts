import { ApiProperty } from "@nestjs/swagger";
import { IsIn, Matches } from "class-validator";
import { PERMISSION_RESOURCE_ID_PATTERN, PermissionResource } from "../permissions.constants";

export class PermissionResourceDto {
  @ApiProperty({ enum: Object.values(PermissionResource) })
  @IsIn(Object.values(PermissionResource))
  type!: PermissionResource;

  @ApiProperty({ example: "all", description: "Item uuid, or `all`" })
  @Matches(PERMISSION_RESOURCE_ID_PATTERN)
  id!: string;
}
