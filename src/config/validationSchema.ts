import Joi from 'joi';

export const validationSchema = Joi.object({
  DATABASE_PORT: Joi.number().required().default(5432),
  DATABASE_HOST: Joi.string().required(),
  DATABASE_USERNAME: Joi.string().required(),
  DATABASE_PASSWORD: Joi.string().required(),
  DATABASE_NAME: Joi.string().required(),
  DATABASE_AUTO_LOAD_ENTITIES: Joi.boolean().required().default(true),
  DATABASE_SYNCHRONIZE: Joi.boolean().required().default(false),
  JWT_SECRET: Joi.string().required(),
  REFRESH_SECRET: Joi.string().required(),
  JWT_AUDIENCE: Joi.string().required(),
  JWT_TOKEN_ISSUER: Joi.string().required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().required(),
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),
  // comma separated list of allowed frontend origins, empty = no CORS
  CORS_ORIGINS: Joi.string().allow('').optional(),
});
