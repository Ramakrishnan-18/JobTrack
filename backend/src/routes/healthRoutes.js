import { Router } from 'express';
import { getHealth } from '../controllers/applicationController.js';

const router = Router();

router.get('/', getHealth);

export default router;
