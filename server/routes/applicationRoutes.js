import express from 'express';
import {
  applyForJob,
  getMyApplications,
  getApplicationsByStudentId,
  getApplicationsByJobId,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('student'), applyForJob);
router.get('/student/me', protect, authorize('student'), getMyApplications);
router.get('/student/:studentId', protect, getApplicationsByStudentId);
router.get('/job/:jobId', protect, authorize('admin', 'company'), getApplicationsByJobId);
router.get('/', protect, authorize('admin', 'company'), getAllApplications);
router.get('/:id', protect, getApplicationById);
router.put('/:id', protect, authorize('admin', 'company'), updateApplicationStatus);

export default router;
