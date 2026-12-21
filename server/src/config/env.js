import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET) {
  if (isProduction) {
    throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
  }
  console.warn('[Config] WARNING: JWT_SECRET is not set. Using an ephemeral random secret for this development session.');
}

const ephemeralDevSecret = crypto.randomBytes(32).toString('hex');

export const config = {
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || ephemeralDevSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'exploria_db'
  },
  aiProvider: process.env.AI_PROVIDER || 'faq',
  aiApiKey: process.env.AI_API_KEY || ''
};
