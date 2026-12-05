import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { RoleGuard } from './role.guard.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorators.js';
import { UserRoleEnum } from '../enums/users-role.enum.js';

function makeContext(user?: { id: string; role: UserRoleEnum }) {
  return {
    getHandler: () => 'handler',
    getClass: () => 'class',
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('RoleGuard', () => {
  let getAllAndOverride: Mock;
  let guard: RoleGuard;

  // decide what the decorators return: { isPublic, roles }
  const setMetadata = (meta: { isPublic?: boolean; roles?: UserRoleEnum[] }) => {
    getAllAndOverride.mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY ? meta.isPublic : meta.roles,
    );
  };

  beforeEach(() => {
    getAllAndOverride = vi.fn();
    guard = new RoleGuard({ getAllAndOverride } as unknown as Reflector);
  });

  it('lets anyone into a public route', () => {
    setMetadata({ isPublic: true, roles: [UserRoleEnum.DOCTOR] });

    expect(guard.canActivate(makeContext())).toBe(true);
  });

  it('lets a user in when the route has no roles', () => {
    setMetadata({});

    expect(
      guard.canActivate(makeContext({ id: '1', role: UserRoleEnum.RECEPTIONIST })),
    ).toBe(true);
  });

  it('lets a user in when the roles list is empty', () => {
    setMetadata({ roles: [] });

    expect(
      guard.canActivate(makeContext({ id: '1', role: UserRoleEnum.RECEPTIONIST })),
    ).toBe(true);
  });

  it('lets a user in when their role is allowed', () => {
    setMetadata({ roles: [UserRoleEnum.DOCTOR] });

    expect(
      guard.canActivate(makeContext({ id: '1', role: UserRoleEnum.DOCTOR })),
    ).toBe(true);
  });

  it('lets a user in when the route allows both roles', () => {
    setMetadata({ roles: [UserRoleEnum.DOCTOR, UserRoleEnum.RECEPTIONIST] });

    expect(
      guard.canActivate(makeContext({ id: '1', role: UserRoleEnum.RECEPTIONIST })),
    ).toBe(true);
  });

  it('blocks a user whose role is not allowed', () => {
    setMetadata({ roles: [UserRoleEnum.DOCTOR] });

    expect(() =>
      guard.canActivate(makeContext({ id: '1', role: UserRoleEnum.RECEPTIONIST })),
    ).toThrow(ForbiddenException);
  });

  it('blocks when there is no user on the request', () => {
    setMetadata({ roles: [UserRoleEnum.DOCTOR] });

    expect(() => guard.canActivate(makeContext())).toThrow(ForbiddenException);
  });

  it('reads the metadata from the handler and the class', () => {
    setMetadata({ roles: [UserRoleEnum.DOCTOR] });

    guard.canActivate(makeContext({ id: '1', role: UserRoleEnum.DOCTOR }));

    expect(getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, [
      'handler',
      'class',
    ]);
  });
});
