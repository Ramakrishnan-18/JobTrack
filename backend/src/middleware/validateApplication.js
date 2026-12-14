import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import {
  ALLOWED_APPLICATION_FIELDS,
  APPLICATION_STATUSES,
  JOB_TYPES,
} from '../utils/constants.js';

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidDateInput = (value) => {
  if (value === null || value === undefined || value === '') return true;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
};

/**
 * Validates and sanitizes POST/PUT application payloads.
 * On POST (isUpdate = false), companyName and jobRole are required.
 */
export const validateApplicationBody = (isUpdate = false) => (req, _res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new ApiError(400, 'Request body must be a valid JSON object'));
  }

  const errors = [];
  const sanitized = {};

  for (const field of ALLOWED_APPLICATION_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      const value = req.body[field];
      sanitized[field] = typeof value === 'string' ? value.trim() : value;
    }
  }

  if (isUpdate && Object.keys(sanitized).length === 0) {
    return next(new ApiError(400, 'At least one valid application field must be provided for update'));
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(sanitized, 'companyName')) {
    if (typeof sanitized.companyName !== 'string' || sanitized.companyName.length < 2) {
      errors.push({ field: 'companyName', message: 'Company name is required and must be at least 2 characters' });
    } else if (sanitized.companyName.length > 120) {
      errors.push({ field: 'companyName', message: 'Company name cannot exceed 120 characters' });
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(sanitized, 'jobRole')) {
    if (typeof sanitized.jobRole !== 'string' || sanitized.jobRole.length < 2) {
      errors.push({ field: 'jobRole', message: 'Job role is required and must be at least 2 characters' });
    } else if (sanitized.jobRole.length > 120) {
      errors.push({ field: 'jobRole', message: 'Job role cannot exceed 120 characters' });
    }
  }

  if (Object.prototype.hasOwnProperty.call(sanitized, 'status')) {
    if (!APPLICATION_STATUSES.includes(sanitized.status)) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      });
    }
  }

  if (Object.prototype.hasOwnProperty.call(sanitized, 'jobType') && sanitized.jobType !== '') {
    if (!JOB_TYPES.includes(sanitized.jobType)) {
      errors.push({
        field: 'jobType',
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}`,
      });
    }
  }

  if (Object.prototype.hasOwnProperty.call(sanitized, 'applicationUrl') && sanitized.applicationUrl) {
    if (typeof sanitized.applicationUrl !== 'string' || !isValidHttpUrl(sanitized.applicationUrl)) {
      errors.push({
        field: 'applicationUrl',
        message: 'Application URL must be a valid http:// or https:// URL',
      });
    }
  }

  if (Object.prototype.hasOwnProperty.call(sanitized, 'applicationDate')) {
    if (sanitized.applicationDate === '' || sanitized.applicationDate === null) {
      if (!isUpdate) {
        sanitized.applicationDate = new Date();
      } else {
        errors.push({ field: 'applicationDate', message: 'Application date cannot be empty' });
      }
    } else if (!isValidDateInput(sanitized.applicationDate)) {
      errors.push({ field: 'applicationDate', message: 'Application date must be a valid date' });
    } else {
      sanitized.applicationDate = new Date(sanitized.applicationDate);
    }
  }

  if (Object.prototype.hasOwnProperty.call(sanitized, 'interviewDate')) {
    if (sanitized.interviewDate === '' || sanitized.interviewDate === null) {
      sanitized.interviewDate = null;
    } else if (!isValidDateInput(sanitized.interviewDate)) {
      errors.push({ field: 'interviewDate', message: 'Interview date must be a valid date and time' });
    } else {
      sanitized.interviewDate = new Date(sanitized.interviewDate);
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  req.sanitizedBody = sanitized;
  return next();
};

/**
 * Validates that route :id parameter is a valid MongoDB ObjectId.
 */
export const validateObjectIdParam = (req, _res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(new ApiError(400, 'Invalid application ID format'));
  }
  return next();
};
