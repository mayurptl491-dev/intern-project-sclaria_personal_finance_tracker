import 'dotenv/config';

export function loadConfig() {
  const { PORT = 5000, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN = '7d', CLIENT_ORIGIN = 'http://localhost:5173' } = process.env;
  const missing = Object.entries({ MONGODB_URI, JWT_SECRET }).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')} (see .env.example)`);
  if (JWT_SECRET.length < 32 || JWT_SECRET.startsWith('replace-with')) {
    throw new Error('JWT_SECRET must be a random string of at least 32 characters');
  }
  return {
    port: Number(PORT),
    mongoUri: MONGODB_URI,
    jwtSecret: JWT_SECRET,
    jwtExpiresIn: JWT_EXPIRES_IN,
    clientOrigins: CLIENT_ORIGIN.split(',').map((o) => o.trim().replace(/\/$/, '')),
  };
}
