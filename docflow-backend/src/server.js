import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import conversionRoutes from './routes/conversion.routes.js';
import integrationRoutes from './routes/integration.routes.js';

import { generalLimiter } from './middleware/rateLimiter.middleware.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';

dotenv.config();

const app = express();

// 1. helmet - security headers
app.use(helmet());

// 2. cors
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// 3. body parser limit 10mb
app.use(express.json({ limit: '10mb' }));

// 4. urlencoded limit 10mb
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. sanitize NoSQL
app.use(mongoSanitize());

// 6. general rate limiter
app.use(generalLimiter);

// 7. request logging
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/conversions', conversionRoutes);
app.use('/api/integrations', integrationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
  });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

export default app;
