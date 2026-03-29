import jwt from 'jsonwebtoken';
import { verifyAccessToken } from '../utils/tokenUtils.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import redisClient from '../config/redis.js';
import asyncHandler from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw ApiError.unauthorized('Not authorized to access this route');
  }

  const isBlacklisted = await redisClient.get(`bl_${token}`);
  if (isBlacklisted) {
    throw ApiError.unauthorized('Token is no longer valid');
  }

  const decoded = verifyAccessToken(token);

  const user = await User.findById(decoded.id);
  if (!user || user.deleted) {
    throw ApiError.unauthorized('User no longer exists');
  }

  req.user = user;
  req.token = token; // Keep token to access it during logout
  next();
});

export const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next();
  }

  const isBlacklisted = await redisClient.get(`bl_${token}`);
  if (isBlacklisted) {
    return next();
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id);
    if (user && !user.deleted) {
      req.user = user;
    }
  } catch (err) {
    // optional auth, fail silently
  }

  next();
});

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw ApiError.forbidden('User role not authorized to access this route');
    }
    next();
  };
};
