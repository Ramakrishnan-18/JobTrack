import mongoose from 'mongoose';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants.js';

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      minlength: [2, 'Job role must be at least 2 characters'],
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}`,
      },
      default: 'Full-time',
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      },
      default: 'Applied',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [80, 'Salary/Stipend cannot exceed 80 characters'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
      default: '',
    },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Application URL cannot exceed 500 characters'],
      default: '',
      validate: {
        validator: isValidHttpUrl,
        message: 'Application URL must be a valid http:// or https:// URL',
      },
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
      default: '',
    },
    interviewNotes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Interview notes cannot exceed 3000 characters'],
      default: '',
    },
    interviewPrep: {
      type: String,
      trim: true,
      maxlength: [3000, 'Interview preparation details cannot exceed 3000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

applicationSchema.index({ companyName: 'text', jobRole: 'text' });
applicationSchema.index({ user: 1, status: 1, applicationDate: -1 });
applicationSchema.index({ user: 1, interviewDate: 1 });

export const Application = mongoose.model('Application', applicationSchema);
