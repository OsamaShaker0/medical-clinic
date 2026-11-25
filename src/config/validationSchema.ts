import Joi from 'joi';

export const validationSchema = Joi.object({
  DATABASE_PORT: Joi.number().required().default(5432),
  DATABASE_HOST: Joi.string().required(),
  DATABASE_USERNAME: Joi.string().required(),
  DATABASE_PASSWORD: Joi.string().required(),
  DATABASE_NAME: Joi.string().required(),
  DATABASE_AUTO_LOAD_ENTITIES: Joi.boolean().required().default(true),
  DATABASE_SYNCHRONIZE: Joi.boolean().required().default(false),
});
