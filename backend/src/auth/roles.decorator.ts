import { SetMetadata } from '@nestjs/common';

// Định nghĩa các Role khớp với kiểu ENUM trong PostgreSQL
export enum WorkspaceRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  GUEST = 'GUEST',
}

// Tạo decorator @Roles()
export const ROLES_KEY = 'roles';
export const Roles = (...roles: WorkspaceRole[]) => SetMetadata(ROLES_KEY, roles);