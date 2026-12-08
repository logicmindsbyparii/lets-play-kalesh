import 'dotenv/config';

function fail(message) {
  console.error(`\n[config] ${message}\n  → Copy server/.env.example to server/.env and fill it in.\n`);
  process.exit(1);
}

const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) fail('MONGODB_URI is missing.');
if (!jwtSecret || jwtSecret.length < 32) fail('JWT_SECRET is missing or shorter than 32 characters.');

export const config = {
  port: Number(process.env.PORT) || 5050,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  mongoUri,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  adminEmail: (process.env.ADMIN_EMAIL || 'letsplaykalesh@gmail.com').toLowerCase(),
  defaultCountryCode: (process.env.DEFAULT_COUNTRY_CODE || '91').replace(/\D/g, ''),
  trustProxy: process.env.TRUST_PROXY === 'true',
};
