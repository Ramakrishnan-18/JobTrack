import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { getDatabaseStatus } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

// Separated development memory user store used ONLY when DEV_FALLBACK=true and MongoDB is unconfigured.
const devUserStore = [];

const isUsingMongo = () => getDatabaseStatus().mode === 'atlas';

const ensureStorageAvailable = () => {
  const status = getDatabaseStatus();
  if (status.mode === 'disconnected' || status.mode === 'uninitialized') {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI in backend/.env for MongoDB Atlas.'
    );
  }
};

export const getJwtSecret = () => {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;

  if (process.env.NODE_ENV === 'test' || process.env.DEV_FALLBACK === 'true') {
    return 'jobtrack-dev-only-jwt-secret-change-in-production';
  }

  throw new ApiError(500, 'JWT_SECRET is not configured on the server');
};

export const signAuthToken = (userId) =>
  jwt.sign({ sub: String(userId) }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sanitizeUser = (user) => ({
  _id: String(user._id),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

export const registerUser = async ({ name, email, password }) => {
  ensureStorageAvailable();
  const normalizedEmail = email.trim().toLowerCase();

  if (isUsingMongo()) {
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists');
    }

    const created = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const user = sanitizeUser(created);
    const token = signAuthToken(user._id);
    return { user, token };
  }

  const existingDev = devUserStore.find((u) => u.email === normalizedEmail);
  if (existingDev) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date();
  const createdDev = {
    _id: new mongoose.Types.ObjectId().toString(),
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  };
  devUserStore.push(createdDev);

  const user = sanitizeUser(createdDev);
  const token = signAuthToken(user._id);
  return { user, token };
};

export const loginUser = async ({ email, password }) => {
  ensureStorageAvailable();
  const normalizedEmail = email.trim().toLowerCase();

  if (isUsingMongo()) {
    const doc = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!doc) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const isMatch = await doc.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const user = sanitizeUser(doc);
    const token = signAuthToken(user._id);
    return { user, token };
  }

  const found = devUserStore.find((u) => u.email === normalizedEmail);
  if (!found) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, found.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const user = sanitizeUser(found);
  const token = signAuthToken(user._id);
  return { user, token };
};

export const getUserById = async (userId) => {
  ensureStorageAvailable();

  if (isUsingMongo()) {
    const doc = await User.findById(userId).lean();
    if (!doc) return null;
    return sanitizeUser(doc);
  }

  const found = devUserStore.find((u) => u._id === String(userId));
  return found ? sanitizeUser(found) : null;
};

export const clearDevUserStore = () => {
  devUserStore.length = 0;
};
