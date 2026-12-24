import express from 'express';
import {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  checkJobEligibility,
  getEligibleStudentsList,
  getRecommendedJobs,
} from '../controllers/jobController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getAllJobs);
router.get('/recommended/me', protect, authorize('student'), getRecommendedJobs);
router.get('/:jobId/check-eligibility/:studentId', protect, checkJobEligibility);
router.get('/:jobId/eligible-students', protect, authorize('admin', 'company'), getEligibleStudentsList);
router.get('/:id', optionalAuth, getJobById);
router.post('/', protect, authorize('admin'), createJob);
router.put('/:id', protect, authorize('admin'), updateJob);
router.delete('/:id', protect, authorize('admin'), deleteJob);

export default router;
