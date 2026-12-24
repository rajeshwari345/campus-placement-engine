import express from 'express';
import {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
} from '../controllers/companyController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadLogo } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);
router.post('/', protect, authorize('admin'), uploadLogo.single('logo'), createCompany);
router.put('/:id', protect, authorize('admin', 'company'), uploadLogo.single('logo'), updateCompany);
router.delete('/:id', protect, authorize('admin'), deleteCompany);

export default router;
