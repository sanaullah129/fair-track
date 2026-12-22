import dotenv from 'dotenv';
import { IEnvConfig } from './IEnvConfig';

dotenv.config();

const DEFAULT_JWT_SECRET = 'your_jwt_secret_key_here';
const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || DEFAULT_JWT_SECRET;

// Never run production with a guessable signing secret: anyone could forge tokens.
if (nodeEnv === 'production' && jwtSecret === DEFAULT_JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

const envConfig: IEnvConfig = Object.freeze({
  nodeEnv,
  port: parseInt(process.env.PORT || '3001', 10),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/fair-track',
  jwtSecret,
  jwtExpire: process.env.JWT_EXPIRE || '1d',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  apiPrefix: '/api',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
});

export default envConfig;
