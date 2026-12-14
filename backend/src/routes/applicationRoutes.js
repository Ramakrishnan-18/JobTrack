import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplicationStats,
  getApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateApplicationBody,
  validateObjectIdParam,
} from '../middleware/validateApplication.js';

const router = Router();

router.use(protect);

// Register /stats before /:id so "stats" is not captured as an ID param
router.get('/stats', getApplicationStats);

router
  .route('/')
  .get(getApplications)
  .post(validateApplicationBody(false), createApplication);

router
  .route('/:id')
  .all(validateObjectIdParam)
  .get(getApplicationById)
  .put(validateApplicationBody(true), updateApplication)
  .delete(deleteApplication);

export default router;
