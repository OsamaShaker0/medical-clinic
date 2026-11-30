import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IS_PUBLIC_KEY } from '../decorators/public.decorators.js';
import { Payload } from '../providers/tokens.provider.js';
import { UserRoleEnum } from '../enums/users-role.enum.js';
import { DoctorService } from '../../doctor/doctor.service.js';
import { ReceptionistService } from '../../receptionist/receptionist.service.js';

interface AuthenticatedRequest extends Request {
  user: Payload;
}

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly doctorsService: DoctorService,
    private readonly receptionistService: ReceptionistService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const token = this.extractTokenFromRequest(request);

    let payload: Payload;

    try {
      payload = await this.jwtService.verifyAsync<Payload>(token, {
        secret: this.configService.getOrThrow<string>('jwt.secret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    let user: unknown;

    switch (payload.role) {
      case UserRoleEnum.DOCTOR:
        user = await this.doctorsService.findOneById(payload.id);
        break;

      case UserRoleEnum.RECEPTIONIST:
        user = await this.receptionistService.findOneById(payload.id);
        break;

      default:
        throw new UnauthorizedException('Invalid user role');
    }

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    request.user = payload;

    return true;
  }

  private extractTokenFromRequest(request: Request): string {
    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException();
    }

    const [type, token, ...extra] = authorization.trim().split(/\s+/);

    if (type !== 'Bearer' || !token || extra.length > 0) {
      throw new UnauthorizedException('Invalid authorization header');
    }

    return token;
  }
}
