import { Injectable } from '@nestjs/common';

@Injectable()
export abstract class HashingProvider {
  abstract hashPassword(password: string | Buffer): Promise<string>;
  abstract comparePassword(
    password: string | Buffer,
    originalPassowrd: string,
  ): Promise<boolean>;
  abstract hashedVerifyEmailToken(token: string | Buffer): Promise<string>;
}
