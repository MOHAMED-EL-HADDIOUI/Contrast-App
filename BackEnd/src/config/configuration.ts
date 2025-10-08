export const configuration = () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  
  database: {
    url: process.env.DATABASE_URL,
  },
  
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD,
  },
  
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  
  email: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  
  rateLimit: {
    ttl: parseInt(process.env.RATE_LIMIT_TTL, 10) || 60,
    limit: parseInt(process.env.RATE_LIMIT_LIMIT, 10) || 100,
  },
  
  matching: {
    demographicDistanceWeight: parseFloat(process.env.DEMOGRAPHIC_DISTANCE_WEIGHT) || 0.3,
    ageDifferenceWeight: parseFloat(process.env.AGE_DIFFERENCE_WEIGHT) || 0.2,
    geographicDifferenceWeight: parseFloat(process.env.GEOGRAPHIC_DIFFERENCE_WEIGHT) || 0.2,
    activitySimilarityWeight: parseFloat(process.env.ACTIVITY_SIMILARITY_WEIGHT) || 0.3,
    minAgeDifference: parseInt(process.env.MIN_AGE_DIFFERENCE, 10) || 10,
    safetyThreshold: parseFloat(process.env.SAFETY_THRESHOLD) || 0.7,
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  },
  
  websocket: {
    corsOrigin: process.env.WS_CORS_ORIGIN || 'http://localhost:3001',
  },
  
  ollama: {
    enabled: process.env.OLLAMA_ENABLED === 'true',
    baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    model: process.env.OLLAMA_MODEL || 'deepseek-r1:1.5b',
  },
});