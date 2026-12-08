import type { Request } from "express";

export interface SessionUser {
  userId: string;
  departmentId: string;
}

export interface SessionPayload {
  sub: string;
  departmentId: string;
}

export interface AuthRequest extends Request {
  user?: SessionUser;
  isInternalCall?: boolean;
}
