import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  startSubmissionValidator,
  submitAnswersValidator,
  submissionIdValidator,
} from '../validators/submission.validator.js';
import * as ctrl from '../controllers/submission.controller.js';

const router = Router();

// Student routes
router.post('/start',                    protect, authorize('student'), startSubmissionValidator, validate, ctrl.startExam);
router.get ('/mine',                     protect, authorize('student'), ctrl.getMySubmissions);
router.get ('/exam/:examId/mine',        protect, authorize('student'), ctrl.getMySubmissionForExam);
router.put ('/:id/draft',               protect, authorize('student'), submissionIdValidator, validate, ctrl.saveDraft);
router.put ('/:id/submit',              protect, authorize('student'), submitAnswersValidator, validate, ctrl.submitExam);

// Teacher routes
router.get ('/exam/:examId',            protect, authorize('teacher', 'admin'), ctrl.getExamSubmissions);

// Shared (student sees own, teacher sees all for their exam)
router.get ('/:id',                     protect, submissionIdValidator, validate, ctrl.getSubmissionById);

export default router;
