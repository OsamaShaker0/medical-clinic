import { Injectable } from '@nestjs/common';
import { HashingProvider } from './hashing.provider.js';
import bcrypt from 'bcrypt';
@Injectable()
export class BcryptProvider implements HashingProvider {
  public async hashPassword(password: string | Buffer): Promise<string> {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  }
  public async comparePassword(
    password: string | Buffer,
    originalPassowrd: string,
  ): Promise<boolean> {
    const isMatch = await bcrypt.compare(password, originalPassowrd);
    return isMatch;
  }
  public async hashedVerifyEmailToken(token: string | Buffer): Promise<string> {
    const salt = await bcrypt.genSalt(8);
    const hashedPassword = await bcrypt.hash(token, salt);
    return hashedPassword;
  }
}
