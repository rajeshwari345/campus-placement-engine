import express from 'express';
import { getMe, syncAccount, logout } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', protect, getMe);
router.post('/sync', protect, syncAccount);
router.post('/logout', logout);

export default router;
