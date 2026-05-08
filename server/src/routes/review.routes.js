import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import * as reviewService from '../services/review.service.js';

const router = Router();

// POST /api/review/:submissionId  — teacher overrides marks
router.post('/:submissionId', protect, authorize('teacher', 'admin'), asyncHandler(async (req, res) => {
  const submission = await reviewService.reviewSubmission(
    req.params.submissionId,
    req.user._id,
    req.user.role,
    req.body
  );
  res.json({ success: true, submission });
}));

// POST /api/review/:submissionId/publish  — publish one result
router.post('/:submissionId/publish', protect, authorize('teacher', 'admin'), asyncHandler(async (req, res) => {
  const submission = await reviewService.publishResult(
    req.params.submissionId,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, submission });
}));

// POST /api/review/exam/:examId/publish-all  — publish all
router.post('/exam/:examId/publish-all', protect, authorize('teacher', 'admin'), asyncHandler(async (req, res) => {
  const result = await reviewService.publishAllResults(
    req.params.examId,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, ...result });
}));

export default router;
