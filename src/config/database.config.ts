import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  port: Number(process.env.DATABASE_PORT) ?? 5432,
  host: process.env.DATABASE_HOST,
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  name: process.env.DATABASE_NAME,
  autoLoad: Boolean(process.env.DATABASE_AUTO_LOAD_ENTITIES) ?? true,
  synchronize: Boolean(process.env.DATABASE_SYNCHRONIZE) ?? false,
}));
