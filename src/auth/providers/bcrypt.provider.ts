import { Injectable } from '@nestjs/common';
import { HashingProvider } from './hashing.provider.js';
import bcrypt from 'bcrypt';
@Injectable()
export class BcryptProvider implements HashingProvider {
  public async hash(password: string | Buffer): Promise<string> {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  }

  public async compare(
    password: string | Buffer,
    originalPassowrd: string,
  ): Promise<boolean> {
    const isMatch = await bcrypt.compare(password, originalPassowrd);
    return isMatch;
  }
}
