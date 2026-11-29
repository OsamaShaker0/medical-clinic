import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRoleEnum } from '../enums/users-role.enum.js';
import { ConfigService } from '@nestjs/config';
export interface Payload {
  id: string;
  email?: string;
  role?: UserRoleEnum;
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

  public async signRefreshToken(id: string) {
    
    return await this.jwtService.signAsync(
      { id },
      {
        secret: this.configService.getOrThrow('jwt.secret'),
        audience: this.configService.getOrThrow('jwt.audience'),
        issuer: this.configService.getOrThrow('jwt.tokenIssuer'),
        expiresIn: this.configService.getOrThrow('jwt.refreshExpiresIn'),
      },
    );
  }

  public async createTokens(payload: Payload) {
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccessToken(payload),
      this.signRefreshToken(payload.id),
    ]);

    return { accessToken, refreshToken };
  }
}
