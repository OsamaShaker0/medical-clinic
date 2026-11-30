import { SetMetadata } from '@nestjs/common';
import { UserRoleEnum } from '../enums/users-role.enum.js';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRoleEnum[]) =>
  SetMetadata(ROLES_KEY, roles);
