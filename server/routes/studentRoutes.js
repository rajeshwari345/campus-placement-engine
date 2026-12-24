import express from 'express';
import {
  getAllStudents,
  getStudentById,
  getMyProfile,
  updateStudent,
  uploadResumeFile,
  deleteStudent,
} from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';

const router = express.Router();

router.get('/profile/me', protect, authorize('student'), getMyProfile);
router.get('/', protect, authorize('admin', 'company'), getAllStudents);
router.get('/:id', protect, getStudentById);
router.put('/:id', protect, updateStudent);
router.post('/:id/resume', protect, uploadResume.single('resume'), uploadResumeFile);
router.delete('/:id', protect, authorize('admin'), deleteStudent);

export default router;
