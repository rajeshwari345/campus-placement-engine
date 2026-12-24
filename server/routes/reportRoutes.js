import express from 'express';
import {
  getOverviewStats,
  getBranchReport,
  getCompanyReport,
  exportReportCSV,
} from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/overview', protect, authorize('admin'), getOverviewStats);
router.get('/branch', protect, authorize('admin'), getBranchReport);
router.get('/company', protect, authorize('admin'), getCompanyReport);
router.get('/export-csv', protect, authorize('admin'), exportReportCSV);

export default router;
