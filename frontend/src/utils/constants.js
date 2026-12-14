export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
  'Withdrawn',
];

export const JOB_TYPES = [
  'Full-time',
  'Internship',
  'Part-time',
  'Contract',
  'Freelance',
  'Remote',
];

export const STATUS_COLORS = {
  Applied: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE', chart: '#2563EB' },
  Assessment: { bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE', chart: '#7C3AED' },
  Interview: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A', chart: '#D97706' },
  Selected: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0', chart: '#10B981' },
  Rejected: { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA', chart: '#EF4444' },
  Withdrawn: { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1', chart: '#64748B' },
};

export const formatDate = (value, style = 'medium') => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  if (style === 'iso') {
    return date.toISOString().slice(0, 10);
  }
  if (style === 'short') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const toDateTimeLocalValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};
