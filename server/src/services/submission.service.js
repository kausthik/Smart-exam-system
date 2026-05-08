import Submission from '../models/submission.model.js';
import Exam from '../models/exam.model.js';
import { gradeMCQ, aggregateMCQScore, calculateGrade } from '../utils/grading.utils.js';

const err = (msg, code = 400) => { const e = new Error(msg); e.statusCode = code; return e; };

/* ─────────────────────────────────────────────
   START — student begins an exam
───────────────────────────────────────────── */
export async function startExam(studentId, examId) {
  const exam = await Exam.findById(examId);
  if (!exam) throw err('Exam not found', 404);
  if (!['published', 'active'].includes(exam.status)) throw err('Exam is not available', 403);

  // Check if already started
  const existing = await Submission.findOne({ exam: examId, student: studentId });
  if (existing) {
    if (existing.status === 'submitted') throw err('You have already submitted this exam', 409);
    // Resume in-progress
    return { submission: existing, exam, resumed: true };
  }

  const submission = await Submission.create({
    exam: examId,
    student: studentId,
    status: 'in-progress',
    startedAt: new Date(),
    answers: [],
  });

  return { submission, exam, resumed: false };
}

/* ─────────────────────────────────────────────
   SAVE DRAFT — auto-save answers mid-exam
───────────────────────────────────────────── */
export async function saveDraftAnswers(submissionId, studentId, answers) {
  const submission = await Submission.findById(submissionId);
  if (!submission) throw err('Submission not found', 404);
  if (submission.student.toString() !== studentId.toString()) throw err('Forbidden', 403);
  if (submission.status !== 'in-progress') throw err('Exam already submitted', 409);

  submission.answers = answers;
  await submission.save();
  return submission;
}

/* ─────────────────────────────────────────────
   SUBMIT — finalise, auto-grade MCQs
───────────────────────────────────────────── */
export async function submitExam(submissionId, studentId, rawAnswers) {
  const submission = await Submission.findById(submissionId).populate('exam');
  if (!submission) throw err('Submission not found', 404);
  if (submission.student.toString() !== studentId.toString()) throw err('Forbidden', 403);
  if (submission.status !== 'in-progress') throw err('Exam already submitted', 409);

  const exam = submission.exam;
  const questionMap = new Map(exam.questions.map((q) => [q._id.toString(), q]));

  // Grade each answer
  const gradedAnswers = rawAnswers.map((a) => {
    const question = questionMap.get(a.questionId?.toString());
    if (!question) return a;

    if (a.questionType === 'mcq') {
      const { isCorrect, marksAwarded } = gradeMCQ(question, a.selectedOptionIndex);
      return { ...a, isCorrect, marksAwarded };
    }

    // Subjective — marks pending AI/teacher
    return { ...a, marksAwarded: null, isReviewedByTeacher: false };
  });

  const mcqScore = aggregateMCQScore(gradedAnswers);
  const submittedAt = new Date();
  const timeTakenMinutes = Math.round((submittedAt - submission.startedAt) / 60000);

  submission.answers = gradedAnswers;
  submission.status = 'submitted';
  submission.submittedAt = submittedAt;
  submission.timeTakenMinutes = timeTakenMinutes;
  submission.mcqScore = mcqScore;

  // If exam is MCQ-only AND showResultImmediately, publish right away
  const hasSubjective = exam.questions.some((q) => q.type === 'subjective');
  if (!hasSubjective && exam.showResultImmediately) {
    const totalScore = mcqScore;
    const percentage = exam.totalMarks > 0 ? Math.round((totalScore / exam.totalMarks) * 100) : 0;
    submission.totalScore = totalScore;
    submission.percentage = percentage;
    submission.grade = calculateGrade(percentage);
    submission.isPassed = totalScore >= exam.passingMarks;
    submission.status = 'published';
  }

  await submission.save();
  return submission;
}

/* ─────────────────────────────────────────────
   GET — student views their own submission
───────────────────────────────────────────── */
export async function getMySubmission(studentId, examId) {
  return Submission.findOne({ student: studentId, exam: examId })
    .populate('exam', 'title subject totalMarks passingMarks durationMinutes showResultImmediately');
}

export async function getMySubmissions(studentId) {
  return Submission.find({ student: studentId })
    .populate('exam', 'title subject totalMarks passingMarks status')
    .sort({ createdAt: -1 });
}

export async function getSubmissionById(submissionId, requesterId, requesterRole) {
  const submission = await Submission.findById(submissionId)
    .populate('exam', 'title subject totalMarks passingMarks durationMinutes questions')
    .populate('student', 'name email rollNumber department semester');

  if (!submission) throw err('Submission not found', 404);

  // Students can only see their own
  if (requesterRole === 'student' && submission.student._id.toString() !== requesterId.toString()) {
    throw err('Forbidden', 403);
  }

  return submission;
}

/* ─────────────────────────────────────────────
   TEACHER — get all submissions for an exam
───────────────────────────────────────────── */
export async function getExamSubmissions(examId, teacherId, requesterRole) {
  const exam = await Exam.findById(examId);
  if (!exam) throw err('Exam not found', 404);
  if (requesterRole !== 'admin' && exam.teacher.toString() !== teacherId.toString()) {
    throw err('Forbidden', 403);
  }

  return Submission.find({ exam: examId })
    .populate('student', 'name email rollNumber department semester')
    .sort({ submittedAt: -1 });
}
