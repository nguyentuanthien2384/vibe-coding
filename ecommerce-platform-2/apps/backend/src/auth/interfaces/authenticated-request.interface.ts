import { UserRole } from '@prisma/client';
import { Request } from 'express';

export interface JwtPayload {
  sub: number;
  role: UserRole;
  tokenVersion: number;
  jti: string;
  permissions: string[];
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
  accessToken?: string;
}

export interface OptionalAuthenticatedRequest extends Request {
  user: JwtPayload | null;
  accessToken?: string;
}

