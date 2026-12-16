import mongoose from 'mongoose';
import { loadConfig } from './config/env.js';
import { createApp } from './app.js';

try {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  createApp(config).listen(config.port, () => console.log(`API listening on port ${config.port}`));
} catch (err) {
  console.error('Failed to start:', err.message);
  process.exit(1);
}
