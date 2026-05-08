import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import * as analyticsService from '../services/analytics.service.js';

const router = Router();

// Teacher analytics
router.get('/teacher', protect, authorize('teacher', 'admin'), asyncHandler(async (req, res) => {
  const data = await analyticsService.getTeacherAnalytics(req.user._id);
  res.json({ success: true, ...data });
}));

// Student analytics
router.get('/student', protect, authorize('student'), asyncHandler(async (req, res) => {
  const data = await analyticsService.getStudentAnalytics(req.user._id);
  res.json({ success: true, ...data });
}));

// Admin analytics
router.get('/admin', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const data = await analyticsService.getAdminAnalytics();
  res.json({ success: true, ...data });
}));

// Full result card — student sees own, teacher sees for their exam
router.get('/result/:submissionId', protect, asyncHandler(async (req, res) => {
  const data = await analyticsService.getResultCard(
    req.params.submissionId,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, ...data });
}));

export default router;
