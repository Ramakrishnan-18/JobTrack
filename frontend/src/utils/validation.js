import { APPLICATION_STATUSES, JOB_TYPES } from './constants';

export const isValidHttpUrl = (value) => {
  if (!value || !value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateApplicationForm = (form) => {
  const errors = {};

  const companyName = (form.companyName || '').trim();
  const jobRole = (form.jobRole || '').trim();

  if (!companyName) {
    errors.companyName = 'Company name is required.';
  } else if (companyName.length < 2) {
    errors.companyName = 'Company name must be at least 2 characters.';
  } else if (companyName.length > 120) {
    errors.companyName = 'Company name cannot exceed 120 characters.';
  }

  if (!jobRole) {
    errors.jobRole = 'Job role is required.';
  } else if (jobRole.length < 2) {
    errors.jobRole = 'Job role must be at least 2 characters.';
  } else if (jobRole.length > 120) {
    errors.jobRole = 'Job role cannot exceed 120 characters.';
  }

  if (form.status && !APPLICATION_STATUSES.includes(form.status)) {
    errors.status = 'Select a valid application status.';
  }

  if (form.jobType && !JOB_TYPES.includes(form.jobType)) {
    errors.jobType = 'Select a valid job type.';
  }

  if (form.applicationDate) {
    const parsed = new Date(form.applicationDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.applicationDate = 'Enter a valid application date.';
    }
  } else {
    errors.applicationDate = 'Application date is required.';
  }

  if (form.applicationUrl && !isValidHttpUrl(form.applicationUrl)) {
    errors.applicationUrl = 'Enter a valid URL starting with http:// or https://.';
  }

  if (form.interviewDate) {
    const ivDate = new Date(form.interviewDate);
    if (Number.isNaN(ivDate.getTime())) {
      errors.interviewDate = 'Enter a valid interview date and time.';
    }
  }

  return errors;
};
