import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { getDatabaseStatus } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants.js';

// Separated development memory store used ONLY when DEV_FALLBACK=true and MongoDB is unconfigured.
const devMemoryStore = [];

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

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildStatsFromRecords = (records) => {
  const totalApplications = records.length;

  const statusCounts = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  const jobTypeMap = JOB_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {});

  const monthBuckets = new Map();
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    monthBuckets.set(key, { month: key, label, applications: 0, interviews: 0, selected: 0 });
  }

  const upcomingInterviews = [];
  let completedInterviewsCount = 0;

  for (const record of records) {
    if (statusCounts[record.status] !== undefined) {
      statusCounts[record.status] += 1;
    }

    const jType = record.jobType || 'Full-time';
    jobTypeMap[jType] = (jobTypeMap[jType] || 0) + 1;

    const appDate = record.applicationDate ? new Date(record.applicationDate) : new Date(record.createdAt);
    if (!Number.isNaN(appDate.getTime())) {
      const monthKey = `${appDate.getFullYear()}-${String(appDate.getMonth() + 1).padStart(2, '0')}`;
      if (!monthBuckets.has(monthKey)) {
        const label = appDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        monthBuckets.set(monthKey, { month: monthKey, label, applications: 0, interviews: 0, selected: 0 });
      }
      const bucket = monthBuckets.get(monthKey);
      bucket.applications += 1;
      if (record.status === 'Interview' || record.interviewDate) {
        bucket.interviews += 1;
      }
      if (record.status === 'Selected') {
        bucket.selected += 1;
      }
    }

    if (record.interviewDate) {
      const ivDate = new Date(record.interviewDate);
      if (!Number.isNaN(ivDate.getTime())) {
        if (ivDate >= startOfToday) {
          upcomingInterviews.push(record);
        } else {
          completedInterviewsCount += 1;
        }
      }
    }
  }

  const statusDistribution = APPLICATION_STATUSES.map((status) => ({
    name: status,
    value: statusCounts[status],
  }));

  const jobTypeDistribution = Object.entries(jobTypeMap)
    .filter(([, count]) => count > 0)
    .map(([name, count]) => ({ name, count }));

  const monthlyActivity = Array.from(monthBuckets.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  const interviewReachedCount = records.filter(
    (r) => r.status === 'Interview' || r.status === 'Selected' || Boolean(r.interviewDate)
  ).length;

  const interviewConversionRate = totalApplications
    ? Number(((interviewReachedCount / totalApplications) * 100).toFixed(1))
    : 0;
  const selectionRate = totalApplications
    ? Number(((statusCounts.Selected / totalApplications) * 100).toFixed(1))
    : 0;
  const assessmentRate = totalApplications
    ? Number(((statusCounts.Assessment / totalApplications) * 100).toFixed(1))
    : 0;

  const recentApplications = [...records]
    .sort((a, b) => new Date(b.applicationDate) - new Date(a.applicationDate) || new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  upcomingInterviews.sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));

  return {
    totalApplications,
    statusCounts,
    statusDistribution,
    jobTypeDistribution,
    monthlyActivity,
    rates: {
      interviewConversionRate,
      selectionRate,
      assessmentRate,
    },
    recentApplications,
    upcomingInterviews: upcomingInterviews.slice(0, 10),
    completedInterviewsCount,
  };
};

export const listApplications = async (
  userId,
  { search = '', status = '', jobType = '', sort = 'newest', page = 1, limit = 10 } = {}
) => {
  ensureStorageAvailable();

  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
  const sortOrder = sort === 'oldest' ? 1 : -1;

  if (isUsingMongo()) {
    const query = { user: userId };
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ companyName: regex }, { jobRole: regex }, { location: regex }];
    }
    if (status && status !== 'All') {
      query.status = status;
    }
    if (jobType && jobType !== 'All') {
      query.jobType = jobType;
    }

    const total = await Application.countDocuments(query);
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const clampedPage = Math.min(safePage, totalPages);
    const skip = (clampedPage - 1) * safeLimit;

    const items = await Application.find(query)
      .sort({ applicationDate: sortOrder, createdAt: sortOrder })
      .skip(skip)
      .limit(safeLimit)
      .lean();

    return {
      items,
      pagination: {
        total,
        page: clampedPage,
        limit: safeLimit,
        totalPages,
      },
    };
  }

  let filtered = devMemoryStore.filter((item) => item.user === String(userId));
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.companyName.toLowerCase().includes(q) ||
        item.jobRole.toLowerCase().includes(q) ||
        (item.location || '').toLowerCase().includes(q)
    );
  }
  if (status && status !== 'All') {
    filtered = filtered.filter((item) => item.status === status);
  }
  if (jobType && jobType !== 'All') {
    filtered = filtered.filter((item) => item.jobType === jobType);
  }

  filtered.sort((a, b) => {
    const diff = new Date(a.applicationDate) - new Date(b.applicationDate);
    return sortOrder === 1 ? diff : -diff;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const clampedPage = Math.min(safePage, totalPages);
  const start = (clampedPage - 1) * safeLimit;

  return {
    items: filtered.slice(start, start + safeLimit),
    pagination: {
      total,
      page: clampedPage,
      limit: safeLimit,
      totalPages,
    },
  };
};

export const getApplicationById = async (userId, id) => {
  ensureStorageAvailable();

  if (isUsingMongo()) {
    const doc = await Application.findOne({ _id: id, user: userId }).lean();
    if (!doc) {
      throw new ApiError(404, 'Application not found');
    }
    return doc;
  }

  const found = devMemoryStore.find((item) => item._id === id && item.user === String(userId));
  if (!found) {
    throw new ApiError(404, 'Application not found');
  }
  return found;
};

export const createApplication = async (userId, payload) => {
  ensureStorageAvailable();

  if (isUsingMongo()) {
    const created = await Application.create({ ...payload, user: userId });
    return created.toObject();
  }

  const now = new Date();
  const doc = {
    _id: new mongoose.Types.ObjectId().toString(),
    user: String(userId),
    companyName: payload.companyName,
    jobRole: payload.jobRole,
    location: payload.location || '',
    jobType: payload.jobType || 'Full-time',
    applicationDate: payload.applicationDate || now,
    status: payload.status || 'Applied',
    salary: payload.salary || '',
    description: payload.description || '',
    applicationUrl: payload.applicationUrl || '',
    interviewDate: payload.interviewDate || null,
    notes: payload.notes || '',
    interviewNotes: payload.interviewNotes || '',
    interviewPrep: payload.interviewPrep || '',
    createdAt: now,
    updatedAt: now,
  };
  devMemoryStore.push(doc);
  return doc;
};

export const updateApplication = async (userId, id, payload) => {
  ensureStorageAvailable();

  if (isUsingMongo()) {
    const updated = await Application.findOneAndUpdate(
      { _id: id, user: userId },
      { $set: payload },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) {
      throw new ApiError(404, 'Application not found');
    }
    return updated;
  }

  const idx = devMemoryStore.findIndex((item) => item._id === id && item.user === String(userId));
  if (idx === -1) {
    throw new ApiError(404, 'Application not found');
  }
  devMemoryStore[idx] = {
    ...devMemoryStore[idx],
    ...payload,
    updatedAt: new Date(),
  };
  return devMemoryStore[idx];
};

export const deleteApplication = async (userId, id) => {
  ensureStorageAvailable();

  if (isUsingMongo()) {
    const deleted = await Application.findOneAndDelete({ _id: id, user: userId }).lean();
    if (!deleted) {
      throw new ApiError(404, 'Application not found');
    }
    return deleted;
  }

  const idx = devMemoryStore.findIndex((item) => item._id === id && item.user === String(userId));
  if (idx === -1) {
    throw new ApiError(404, 'Application not found');
  }
  const [removed] = devMemoryStore.splice(idx, 1);
  return removed;
};

export const getApplicationStats = async (userId) => {
  ensureStorageAvailable();

  const records = isUsingMongo()
    ? await Application.find({ user: userId }).lean()
    : devMemoryStore.filter((item) => item.user === String(userId));

  return buildStatsFromRecords(records);
};

export const clearDevMemoryStore = () => {
  devMemoryStore.length = 0;
};
