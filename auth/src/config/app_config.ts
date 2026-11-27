export const appConfig = {
  PORT: process.env.PORT || 3000,
  APP_NAME: process.env.APP_NAME || "auth_service",
  APP_ENV: process.env.APP_ENV || "development",
  JWT_SECRET: process.env.JWT_SECRET || "default_secret",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h",
  DB_HOST: process.env.DB_HOST || "auth-postgres-srv",
  DB_PORT: process.env.DB_PORT || 5432,
  DB_USER: process.env.DB_USER || "postgres",
  DB_PASSWORD: process.env.DB_PASSWORD || "salem21211",
  DB_NAME: process.env.DB_NAME || "ticketing_auth",
  LOG_LEVEL: process.env.LOG_LEVEL || "info",
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_USER: process.env.SMTP_HOST,
  SMTP_PASS: process.env.SMTP_HOST,
  SENDER_EMAIL: process.env.SENDER_EMAIL,
  DATABASE_URL:
    process.env.DATABASE_URL ||
    "postgresql://postgres:salem21211@localhost:5432/ticketing_auth?schema=public",
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
};
