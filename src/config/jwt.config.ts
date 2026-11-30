import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET,
  refreshSecret: process.env.REFRESH_SECRET,
  audience: process.env.JWT_AUDIENCE,
  accessExpiresIn : process.env.JWT_ACCESS_EXPIRES_IN,
  tokenIssuer : process.env.JWT_TOKEN_ISSUER,
  refreshExpiresIn : process.env.JWT_REFRESH_EXPIRES_IN,
}));
