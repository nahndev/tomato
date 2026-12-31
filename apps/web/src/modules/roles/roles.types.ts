import type { RoleStatus } from "./roles.constants";

export interface Role {
  id: string;
  departmentId: string;
  name: string;
  description: string | null;
  color: string;
  status: RoleStatus;
  createdAt: string;
  updatedAt: string;
}
