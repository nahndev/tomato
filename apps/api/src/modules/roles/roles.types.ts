import type { RoleStatus } from "./roles.constants";

export interface RoleUpdateData {
  name?: string;
  description?: string | null;
  color?: string;
  status?: RoleStatus;
}
