import dotenv from 'dotenv';
import { connectDB, closeDB } from './config/db.js';
import redisClient from './config/redis.js';
import { conversionQueue } from './config/bull.js';
import app from './server.js';
import logger from './utils/logger.js';
import './services/queue/conversionWorker.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    // 1. Connect MongoDB
    await connectDB();

    // 2. Connect/Test Redis
    const pingResult = await redisClient.ping();
    logger.info(`Redis connected: PING -> ${pingResult}`);

    // 3. Keep bull worker reference so it processes jobs
    // The worker is required above and starts automatically when queue is ready.
    logger.info('Bull conversion worker initialized');

    // 4. Start Express server
    const server = app.listen(PORT, () => {
      logger.info(`DocFlow backend running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    });

    // Graceful shutdown on SIGTERM/SIGINT
    const shutdown = async () => {
      logger.info('SIGTERM/SIGINT received. Shutting down gracefully...');
      
      server.close(async (err) => {
        if (err) logger.error('Error closing server:', err);
        else logger.info('Express server closed');

        try {
          await conversionQueue.close();
          logger.info('Bull queue closed');
          
          await closeDB();
          
          await redisClient.quit();
          logger.info('Redis client closed');
          
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (err) {
    logger.error('Failed to bootstrap application', err);
    process.exit(1);
  }
}

bootstrap();
