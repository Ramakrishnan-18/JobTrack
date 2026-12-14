import { Router } from 'express';
import { getMe, login, register } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateLoginBody, validateRegisterBody } from '../middleware/validateAuth.js';

const router = Router();

router.post('/register', validateRegisterBody, register);
router.post('/login', validateLoginBody, login);
router.get('/me', protect, getMe);

export default router;
