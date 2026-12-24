import express from 'express';
import {
  createInterview,
  getInterviewsByApplication,
  getAllInterviews,
  updateInterview,
  deleteInterview,
} from '../controllers/interviewController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'company'), createInterview);
router.get('/', protect, authorize('admin', 'company'), getAllInterviews);
router.get('/application/:applicationId', protect, getInterviewsByApplication);
router.put('/:id', protect, authorize('admin', 'company'), updateInterview);
router.delete('/:id', protect, authorize('admin'), deleteInterview);

export default router;
