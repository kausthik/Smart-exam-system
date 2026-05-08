import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createExamValidator,
  updateExamValidator,
  examIdValidator,
} from '../validators/exam.validator.js';
import * as ctrl from '../controllers/exam.controller.js';

const router = Router();

// Teacher/Admin routes
router.get   ('/my',          protect, authorize('teacher', 'admin'), ctrl.getMyExams);
router.get   ('/stats',       protect, authorize('teacher', 'admin'), ctrl.getExamStats);
router.post  ('/',            protect, authorize('teacher', 'admin'), createExamValidator, validate, ctrl.createExam);
router.patch ('/:id/publish', protect, authorize('teacher', 'admin'), examIdValidator, validate, ctrl.publishExam);

// Admin only — see all exams
router.get   ('/',            protect, authorize('admin'), ctrl.getAllExams);

// Shared — teacher sees own, student sees published
router.get(
  '/published',
  protect,
  authorize('student', 'teacher', 'admin'),
  ctrl.getPublishedExams
);

router.get   ('/:id',         protect, examIdValidator, validate, ctrl.getExamById);
router.put   ('/:id',         protect, authorize('teacher', 'admin'), updateExamValidator, validate, ctrl.updateExam);
router.delete('/:id',         protect, authorize('teacher', 'admin'), examIdValidator, validate, ctrl.deleteExam);

export default router;
