import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRoleEnum } from '../enums/users-role.enum.js';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
export interface Payload {
  id: string;
  role: UserRoleEnum;
}
@Injectable()
export class TokensProvider {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  public async signAccessToken(payload: Payload) {
    return await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow('jwt.secret'),
      audience: this.configService.getOrThrow('jwt.audience'),
      issuer: this.configService.getOrThrow('jwt.tokenIssuer'),
      expiresIn: this.configService.getOrThrow('jwt.accessExpiresIn'),
    });
  }

  public async signRefreshToken() {
    const token = randomBytes(32).toString('hex');
    return token;
  }

   public async forgetPasswordToken() {
    const token = randomBytes(7).toString('hex');
    return token;
  }

  public async createTokens(payload: Payload) {
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccessToken(payload),
      this.signRefreshToken(),
    ]);

    return { accessToken, refreshToken };
  }

  public async decodeAccessToken(token: string) {
    const payload: Payload = await this.jwtService.decode(token);
    return payload;
  }
}
