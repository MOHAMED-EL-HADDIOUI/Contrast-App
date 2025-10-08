import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),
  API_PREFIX: Joi.string().default('api/v1'),
  
  DATABASE_URL: Joi.string().required(),
  
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').optional(),
  
  JWT_SECRET: Joi.string().required(),
  JWT_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_SECRET: Joi.string().required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  
  SMTP_HOST: Joi.string().optional(),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().optional(),
  SMTP_PASS: Joi.string().optional(),
  
  RATE_LIMIT_TTL: Joi.number().default(60),
  RATE_LIMIT_LIMIT: Joi.number().default(100),
  
  DEMOGRAPHIC_DISTANCE_WEIGHT: Joi.number().min(0).max(1).default(0.3),
  AGE_DIFFERENCE_WEIGHT: Joi.number().min(0).max(1).default(0.2),
  GEOGRAPHIC_DIFFERENCE_WEIGHT: Joi.number().min(0).max(1).default(0.2),
  ACTIVITY_SIMILARITY_WEIGHT: Joi.number().min(0).max(1).default(0.3),
  MIN_AGE_DIFFERENCE: Joi.number().min(1).default(10),
  SAFETY_THRESHOLD: Joi.number().min(0).max(1).default(0.7),
  
  CORS_ORIGIN: Joi.string().default('http://localhost:3001'),
  WS_CORS_ORIGIN: Joi.string().default('http://localhost:3001'),
});
