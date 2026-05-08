import { asyncHandler } from '../middleware/errorHandler.js';
import * as aiService from '../services/ai.service.js';

/** POST /api/ai/evaluate/:submissionId  — evaluate one submission */
export const evaluateSubmission = asyncHandler(async (req, res) => {
  const submission = await aiService.runAIEvaluation(
    req.params.submissionId,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, submission });
});

/** POST /api/ai/evaluate/batch/:examId  — evaluate all submitted answers for an exam */
export const batchEvaluate = asyncHandler(async (req, res) => {
  const results = await aiService.runBatchAIEvaluation(
    req.params.examId,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, results });
});

/** GET /api/ai/status/:examId  — evaluation progress for an exam */
export const getStatus = asyncHandler(async (req, res) => {
  const status = await aiService.getEvaluationStatus(
    req.params.examId,
    req.user._id,
    req.user.role
  );
  res.json({ success: true, status });
});
