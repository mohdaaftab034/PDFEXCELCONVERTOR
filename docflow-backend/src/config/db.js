import mongoose from 'mongoose';
import logger from '../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

const MAX_RETRIES = 5;
const RETRY_DELAY = 3000;

let currentRetries = 0;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/docflow';
  
  while (currentRetries < MAX_RETRIES) {
    try {
      await mongoose.connect(uri);
      logger.info('MongoDB connected successfully');
      return;
    } catch (err) {
      currentRetries++;
      logger.error(`MongoDB connection attempt ${currentRetries} failed: ${err.message}`);
      
      if (currentRetries >= MAX_RETRIES) {
        logger.error('Max retries reached. Exiting...');
        throw err;
      }
      
      logger.info(`Retrying in ${RETRY_DELAY / 1000} seconds...`);
      await new Promise(res => setTimeout(res, RETRY_DELAY));
    }
  }
};

export const closeDB = async () => {
  await mongoose.connection.close();
  logger.info('MongoDB connection closed');
};
