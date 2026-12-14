import { asyncHandler } from '../utils/asyncHandler.js';
import { getDatabaseStatus } from '../config/db.js';
import * as applicationService from '../services/applicationService.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const dbStatus = getDatabaseStatus();
  res.status(200).json({
    success: true,
    message: 'JobTrack API is operational',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: dbStatus,
    },
  });
});

export const getApplications = asyncHandler(async (req, res) => {
  const { search, status, jobType, sort, page, limit } = req.query;
  const result = await applicationService.listApplications(req.user._id, {
    search,
    status,
    jobType,
    sort,
    page,
    limit,
  });

  res.status(200).json({
    success: true,
    message: 'Applications retrieved successfully',
    data: result.items,
    pagination: result.pagination,
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplicationById(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Application retrieved successfully',
    data: application,
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.createApplication(req.user._id, req.sanitizedBody);
  res.status(201).json({
    success: true,
    message: 'Application created successfully',
    data: application,
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplication(
    req.user._id,
    req.params.id,
    req.sanitizedBody
  );
  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    data: application,
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const deleted = await applicationService.deleteApplication(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
    data: deleted,
  });
});

export const getApplicationStats = asyncHandler(async (req, res) => {
  const stats = await applicationService.getApplicationStats(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Application statistics retrieved successfully',
    data: stats,
  });
});
