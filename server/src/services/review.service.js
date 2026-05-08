import Submission from '../models/submission.model.js';
import Exam from '../models/exam.model.js';
import { calculateGrade } from '../utils/grading.utils.js';

const err = (msg, code = 400) => { const e = new Error(msg); e.statusCode = code; return e; };

/**
 * Teacher reviews/overrides marks for a single submission.
 * reviewData.answers = [{ questionId, marksAwarded, teacherComment }]
 */
export async function reviewSubmission(submissionId, requesterId, requesterRole, reviewData) {
  const submission = await Submission.findById(submissionId).populate('exam');
  if (!submission) throw err('Submission not found', 404);

  const exam = submission.exam;

  if (requesterRole !== 'admin' && exam.teacher.toString() !== requesterId.toString()) {
    throw err('You do not own this exam', 403);
  }

  if (!['submitted', 'ai-evaluated', 'teacher-reviewed'].includes(submission.status)) {
    throw err(`Cannot review a submission with status '${submission.status}'`, 409);
  }

  // Apply teacher overrides answer-by-answer
  const overrideMap = new Map(
    (reviewData.answers ?? []).map((a) => [a.questionId?.toString(), a])
  );

  submission.answers.forEach((answer) => {
    const override = overrideMap.get(answer.questionId?.toString());
    if (!override) return;

    // Clamp marks to max for that question
    const question = exam.questions.find(
      (q) => q._id.toString() === answer.questionId?.toString()
    );
    const maxMarks = question?.marks ?? Infinity;

    answer.marksAwarded       = Math.min(maxMarks, Math.max(0, Number(override.marksAwarded) ?? answer.marksAwarded));
    answer.teacherComment     = override.teacherComment ?? answer.teacherComment;
    answer.isReviewedByTeacher = true;
  });

  // Recalculate totals
  const totalScore = submission.answers.reduce((sum, a) => sum + (a.marksAwarded ?? 0), 0);
  const percentage = exam.totalMarks > 0
    ? Math.round((totalScore / exam.totalMarks) * 100)
    : 0;

  submission.totalScore       = totalScore;
  submission.percentage       = percentage;
  submission.grade            = calculateGrade(percentage);
  submission.isPassed         = totalScore >= exam.passingMarks;
  submission.teacherNote      = reviewData.teacherNote ?? submission.teacherNote;
  submission.status           = 'teacher-reviewed';

  await submission.save();
  return submission;
}

/**
 * Publish result for a single submission — student can now see their score.
 */
export async function publishResult(submissionId, requesterId, requesterRole) {
  const submission = await Submission.findById(submissionId).populate('exam');
  if (!submission) throw err('Submission not found', 404);

  const exam = submission.exam;
  if (requesterRole !== 'admin' && exam.teacher.toString() !== requesterId.toString()) {
    throw err('Forbidden', 403);
  }

  if (!['teacher-reviewed', 'ai-evaluated'].includes(submission.status)) {
    throw err(`Cannot publish a submission with status '${submission.status}'`, 409);
  }

  // If not teacher-reviewed yet, finalise with AI scores
  if (submission.status === 'ai-evaluated') {
    const totalScore = submission.answers.reduce((sum, a) => sum + (a.marksAwarded ?? 0), 0);
    const percentage = exam.totalMarks > 0
      ? Math.round((totalScore / exam.totalMarks) * 100)
      : 0;
    submission.totalScore = totalScore;
    submission.percentage = percentage;
    submission.grade      = calculateGrade(percentage);
    submission.isPassed   = totalScore >= exam.passingMarks;
  }

  submission.status = 'published';
  await submission.save();
  return submission;
}

/**
 * Publish results for ALL teacher-reviewed / ai-evaluated submissions of an exam.
 */
export async function publishAllResults(examId, requesterId, requesterRole) {
  const exam = await Exam.findById(examId);
  if (!exam) throw err('Exam not found', 404);

  if (requesterRole !== 'admin' && exam.teacher.toString() !== requesterId.toString()) {
    throw err('Forbidden', 403);
  }

  const submissions = await Submission.find({
    exam: examId,
    status: { $in: ['teacher-reviewed', 'ai-evaluated'] },
  });

  if (submissions.length === 0) throw err('No reviewed submissions ready to publish', 422);

  let published = 0;
  for (const sub of submissions) {
    if (sub.status === 'ai-evaluated') {
      const totalScore = sub.answers.reduce((s, a) => s + (a.marksAwarded ?? 0), 0);
      const percentage = exam.totalMarks > 0 ? Math.round((totalScore / exam.totalMarks) * 100) : 0;
      sub.totalScore = totalScore;
      sub.percentage = percentage;
      sub.grade      = calculateGrade(percentage);
      sub.isPassed   = totalScore >= exam.passingMarks;
    }
    sub.status = 'published';
    await sub.save();
    published++;
  }

  return { published };
}
