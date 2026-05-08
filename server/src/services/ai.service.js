import Submission from '../models/submission.model.js';
import Exam from '../models/exam.model.js';
import { evaluateAllSubjective } from '../utils/ai.utils.js';
import { aggregateMCQScore, calculateGrade } from '../utils/grading.utils.js';

const err = (msg, code = 400) => { const e = new Error(msg); e.statusCode = code; return e; };

/**
 * Run AI evaluation on all subjective answers in a submission.
 * Updates each answer with AI scores, then sets status → 'ai-evaluated'.
 */
export async function runAIEvaluation(submissionId, requesterId, requesterRole) {
  const submission = await Submission.findById(submissionId).populate('exam');
  if (!submission) throw err('Submission not found', 404);

  // Only teacher who owns the exam or admin can trigger
  if (requesterRole === 'student') throw err('Forbidden', 403);

  if (
    requesterRole === 'teacher' &&
    submission.exam.teacher.toString() !== requesterId.toString()
  ) {
    throw err('You do not own this exam', 403);
  }

  if (!['submitted', 'ai-evaluated'].includes(submission.status)) {
    throw err(`Cannot evaluate a submission with status '${submission.status}'`, 409);
  }

  const exam = submission.exam;
  const questionMap = new Map(exam.questions.map((q) => [q._id.toString(), q]));

  // Collect subjective answers that need evaluation
  const subjectivePairs = submission.answers
    .map((answer, index) => ({ answer, question: questionMap.get(answer.questionId?.toString()), index }))
    .filter(({ answer, question }) => answer.questionType === 'subjective' && question);

  if (subjectivePairs.length === 0) {
    throw err('No subjective answers found to evaluate', 422);
  }

  // Call AI in parallel batches
  const aiResults = await evaluateAllSubjective(
    subjectivePairs.map(({ answer, question }) => ({ answer, question })),
    3 // concurrency
  );

  // Write AI results back into submission answers
  aiResults.forEach((result, i) => {
    const { index } = subjectivePairs[i];
    const answer = submission.answers[index];

    if (result.success) {
      const { suggestedMarks, comment, grammarScore, conceptScore, keywordsMatched, reasoning } = result.data;
      answer.aiSuggestedMarks  = suggestedMarks;
      answer.aiComment         = comment;
      answer.aiGrammarScore    = grammarScore;
      answer.aiConceptScore    = conceptScore;
      answer.aiKeywordsMatched = keywordsMatched;
      // Pre-fill marksAwarded with AI suggestion — teacher can override
      answer.marksAwarded      = suggestedMarks;
      answer.teacherComment    = reasoning; // pre-fill with AI reasoning for teacher reference
      answer.isReviewedByTeacher = false;
    } else {
      // AI failed for this answer — mark it clearly so teacher knows to review manually
      answer.aiComment      = `AI evaluation failed: ${result.error}. Please grade manually.`;
      answer.marksAwarded   = 0;
      answer.isReviewedByTeacher = false;
    }
  });

  // Recalculate aggregate scores with AI suggestions
  const mcqScore = aggregateMCQScore(submission.answers);
  const aiSubjectiveScore = submission.answers
    .filter((a) => a.questionType === 'subjective')
    .reduce((sum, a) => sum + (a.marksAwarded ?? 0), 0);

  submission.mcqScore   = mcqScore;
  submission.status     = 'ai-evaluated';

  // Store tentative total (teacher will confirm)
  const tentativeTotal  = mcqScore + aiSubjectiveScore;
  submission.totalScore = tentativeTotal;

  await submission.save();
  return submission;
}

/**
 * Get AI evaluation status for all submissions of an exam.
 * Returns counts: total, submitted, ai-evaluated, teacher-reviewed, published.
 */
export async function getEvaluationStatus(examId, requesterId, requesterRole) {
  const exam = await Exam.findById(examId);
  if (!exam) throw err('Exam not found', 404);

  if (requesterRole !== 'admin' && exam.teacher.toString() !== requesterId.toString()) {
    throw err('Forbidden', 403);
  }

  const submissions = await Submission.find({ exam: examId, status: { $ne: 'in-progress' } });

  return {
    total:           submissions.length,
    submitted:       submissions.filter((s) => s.status === 'submitted').length,
    aiEvaluated:     submissions.filter((s) => s.status === 'ai-evaluated').length,
    teacherReviewed: submissions.filter((s) => s.status === 'teacher-reviewed').length,
    published:       submissions.filter((s) => s.status === 'published').length,
  };
}

/**
 * Batch-trigger AI evaluation for ALL submitted answers in an exam.
 * Processes one at a time to avoid hammering the API.
 */
export async function runBatchAIEvaluation(examId, requesterId, requesterRole) {
  const exam = await Exam.findById(examId);
  if (!exam) throw err('Exam not found', 404);

  if (requesterRole !== 'admin' && exam.teacher.toString() !== requesterId.toString()) {
    throw err('Forbidden', 403);
  }

  const submissions = await Submission.find({
    exam: examId,
    status: 'submitted',
  });

  if (submissions.length === 0) throw err('No submissions pending AI evaluation', 422);

  const results = { success: 0, failed: 0, errors: [] };

  for (const sub of submissions) {
    try {
      await runAIEvaluation(sub._id.toString(), requesterId, requesterRole);
      results.success++;
    } catch (e) {
      results.failed++;
      results.errors.push({ submissionId: sub._id, error: e.message });
    }
  }

  return results;
}
