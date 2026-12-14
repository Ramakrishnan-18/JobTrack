import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getJwtSecret, getUserById } from '../services/authService.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required. Please sign in.'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new ApiError(401, 'Authentication token is missing.'));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid authentication token. Please sign in again.';
    return next(new ApiError(401, message));
  }

  const user = await getUserById(decoded.sub);
  if (!user) {
    return next(new ApiError(401, 'User account no longer exists.'));
  }

  req.user = user;
  return next();
});
