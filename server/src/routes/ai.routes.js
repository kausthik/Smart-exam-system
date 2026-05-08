import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import * as ctrl from '../controllers/ai.controller.js';

const router = Router();

// All AI routes are teacher/admin only — students never trigger evaluation
router.post('/evaluate/:submissionId',  protect, authorize('teacher', 'admin'), ctrl.evaluateSubmission);
router.post('/evaluate/batch/:examId',  protect, authorize('teacher', 'admin'), ctrl.batchEvaluate);
router.get ('/status/:examId',          protect, authorize('teacher', 'admin'), ctrl.getStatus);

export default router;
