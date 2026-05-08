import { asyncHandler } from '../middleware/errorHandler.js';
import * as submissionService from '../services/submission.service.js';

/** POST /api/submissions/start  — student starts an exam */
export const startExam = asyncHandler(async (req, res) => {
  const { submission, exam, resumed } = await submissionService.startExam(
    req.user._id,
    req.body.examId
  );
  res.status(resumed ? 200 : 201).json({ success: true, submission, exam, resumed });
});

/** PUT /api/submissions/:id/draft  — auto-save answers */
export const saveDraft = asyncHandler(async (req, res) => {
  const submission = await submissionService.saveDraftAnswers(
    req.params.id,
    req.user._id,
    req.body.answers
  );
  res.json({ success: true, submission });
});

/** PUT /api/submissions/:id/submit  — final submission */
export const submitExam = asyncHandler(async (req, res) => {
  const submission = await submissionService.submitExam(
    req.params.id,
    req.user._id,
    req.body.answers
  );
  res.json({ success: true, submission });
});

/** GET /api/submissions/mine  — all of the student's submissions */
export const getMySubmissions = asyncHandler(async (req, res) => {
  const submissions = await submissionService.getMySubmissions(req.user._id);
  res.json({ success: true, submissions });
});

/** GET /api/submissions/exam/:examId/mine  — student's submission for one exam */
export const getMySubmissionForExam = asyncHandler(async (req, res) => {
  const submission = await submissionService.getMySubmission(req.user._id, req.params.examId);
  res.json({ success: true, submission });
});

/** GET /api/submissions/:id  — detail view */
export const getSubmissionById = asyncHandler(async (req, res) => {
  const submission = await submissionService.getSubmissionById(
    req.params.id,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, submission });
});

/** GET /api/submissions/exam/:examId  — all submissions for exam (teacher) */
export const getExamSubmissions = asyncHandler(async (req, res) => {
  const submissions = await submissionService.getExamSubmissions(
    req.params.examId,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, submissions });
});
