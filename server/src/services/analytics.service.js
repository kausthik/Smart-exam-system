import Submission from '../models/submission.model.js';
import Exam from '../models/exam.model.js';
import User from '../models/user.model.js';

const err = (msg, code = 400) => { const e = new Error(msg); e.statusCode = code; return e; };

/* ─────────────────────────────────────────────
   TEACHER ANALYTICS — per exam + overall
───────────────────────────────────────────── */
export async function getTeacherAnalytics(teacherId) {
  const exams = await Exam.find({ teacher: teacherId });
  const examIds = exams.map((e) => e._id);

  const submissions = await Submission.find({
    exam: { $in: examIds },
    status: { $in: ['teacher-reviewed', 'published'] },
  }).populate('exam', 'title subject totalMarks passingMarks');

  // Per-exam breakdown
  const examMap = new Map();
  exams.forEach((e) => {
    examMap.set(e._id.toString(), {
      examId:     e._id,
      title:      e.title,
      subject:    e.subject,
      totalMarks: e.totalMarks,
      submissions: 0,
      avgScore:    0,
      avgPct:      0,
      passRate:    0,
      scores:      [],
    });
  });

  submissions.forEach((sub) => {
    const key = sub.exam?._id?.toString() ?? sub.exam?.toString();
    const entry = examMap.get(key);
    if (!entry || sub.totalScore == null) return;
    entry.submissions++;
    entry.scores.push(sub.totalScore);
  });

  const examStats = Array.from(examMap.values()).map((e) => {
    if (e.scores.length === 0) return { ...e, scores: undefined };
    const avg = e.scores.reduce((s, v) => s + v, 0) / e.scores.length;
    const passes = e.scores.filter((s) => {
      const exam = exams.find((ex) => ex._id.toString() === e.examId.toString());
      return s >= (exam?.passingMarks ?? 0);
    }).length;
    return {
      ...e,
      avgScore:  Math.round(avg * 10) / 10,
      avgPct:    e.totalMarks > 0 ? Math.round((avg / e.totalMarks) * 100) : 0,
      passRate:  Math.round((passes / e.scores.length) * 100),
      scores:    undefined,
    };
  });

  // Overall stats
  const allScores = submissions
    .filter((s) => s.percentage != null)
    .map((s) => s.percentage);

  const overall = {
    totalExams:       exams.length,
    totalSubmissions: submissions.length,
    avgPercentage:    allScores.length
      ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
      : 0,
    passCount: submissions.filter((s) => s.isPassed).length,
    failCount: submissions.filter((s) => s.isPassed === false).length,
  };

  // Grade distribution across all exams
  const gradeDistribution = { 'A+': 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  submissions.forEach((s) => {
    if (s.grade && gradeDistribution[s.grade] !== undefined) {
      gradeDistribution[s.grade]++;
    }
  });

  // Submission trend — last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recent = submissions.filter((s) => new Date(s.submittedAt) > thirtyDaysAgo);
  const trendMap = new Map();
  recent.forEach((s) => {
    const day = new Date(s.submittedAt).toISOString().slice(0, 10);
    trendMap.set(day, (trendMap.get(day) ?? 0) + 1);
  });
  const trend = Array.from(trendMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  return { overall, examStats, gradeDistribution, trend };
}

/* ─────────────────────────────────────────────
   STUDENT ANALYTICS — their own performance
───────────────────────────────────────────── */
export async function getStudentAnalytics(studentId) {
  const submissions = await Submission.find({
    student: studentId,
    status:  'published',
  }).populate('exam', 'title subject totalMarks passingMarks');

  if (submissions.length === 0) {
    return { submissions: [], overall: null, subjectBreakdown: [], trend: [] };
  }

  const overall = {
    total:         submissions.length,
    passed:        submissions.filter((s) => s.isPassed).length,
    failed:        submissions.filter((s) => !s.isPassed).length,
    avgPercentage: Math.round(
      submissions.reduce((s, sub) => s + (sub.percentage ?? 0), 0) / submissions.length
    ),
    bestGrade:     submissions.sort((a, b) => (b.percentage ?? 0) - (a.percentage ?? 0))[0]?.grade,
  };

  // Per-subject breakdown
  const subjectMap = new Map();
  submissions.forEach((s) => {
    const subj = s.exam?.subject ?? 'Unknown';
    if (!subjectMap.has(subj)) subjectMap.set(subj, { subject: subj, count: 0, totalPct: 0, passed: 0 });
    const entry = subjectMap.get(subj);
    entry.count++;
    entry.totalPct += s.percentage ?? 0;
    if (s.isPassed) entry.passed++;
  });
  const subjectBreakdown = Array.from(subjectMap.values()).map((e) => ({
    ...e,
    avgPct:   Math.round(e.totalPct / e.count),
    passRate: Math.round((e.passed / e.count) * 100),
  }));

  // Performance over time
  const trend = submissions
    .filter((s) => s.submittedAt)
    .sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt))
    .map((s) => ({
      date:       new Date(s.submittedAt).toISOString().slice(0, 10),
      percentage: s.percentage,
      grade:      s.grade,
      title:      s.exam?.title,
    }));

  return { overall, subjectBreakdown, trend };
}

/* ─────────────────────────────────────────────
   ADMIN ANALYTICS — platform-wide
───────────────────────────────────────────── */
export async function getAdminAnalytics() {
  const [totalUsers, totalExams, totalSubmissions,
         students, teachers, published] = await Promise.all([
    User.countDocuments(),
    Exam.countDocuments(),
    Submission.countDocuments({ status: { $ne: 'in-progress' } }),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    Submission.countDocuments({ status: 'published' }),
  ]);

  return {
    totalUsers, totalExams, totalSubmissions, students, teachers, published,
  };
}

/* ─────────────────────────────────────────────
   RESULT DETAIL — full result card data
───────────────────────────────────────────── */
export async function getResultCard(submissionId, requesterId, requesterRole) {
  const submission = await Submission.findById(submissionId)
    .populate('exam', 'title subject totalMarks passingMarks durationMinutes questions')
    .populate('student', 'name email rollNumber department semester');

  if (!submission) throw err('Result not found', 404);
  if (submission.status !== 'published') throw err('Result not yet published', 403);

  if (
    requesterRole === 'student' &&
    submission.student._id.toString() !== requesterId.toString()
  ) throw err('Forbidden', 403);

  // Build enriched answers with question details
  const questionMap = new Map(
    (submission.exam.questions ?? []).map((q) => [q._id.toString(), q])
  );

  const enrichedAnswers = submission.answers.map((a) => {
    const question = questionMap.get(a.questionId?.toString());
    return {
      questionText:        question?.text ?? '',
      questionType:        a.questionType,
      marks:               question?.marks ?? 0,
      marksAwarded:        a.marksAwarded ?? 0,
      // MCQ
      selectedOptionIndex: a.selectedOptionIndex,
      isCorrect:           a.isCorrect,
      correctOptionIndex:  question?.options?.findIndex((o) => o.isCorrect),
      options:             question?.options?.map((o) => o.text) ?? [],
      // Subjective
      answerText:          a.answerText,
      aiComment:           a.aiComment,
      aiGrammarScore:      a.aiGrammarScore,
      aiConceptScore:      a.aiConceptScore,
      aiKeywordsMatched:   a.aiKeywordsMatched,
      teacherComment:      a.teacherComment,
    };
  });

  return {
    submissionId:   submission._id,
    student:        submission.student,
    exam: {
      title:          submission.exam.title,
      subject:        submission.exam.subject,
      totalMarks:     submission.exam.totalMarks,
      passingMarks:   submission.exam.passingMarks,
      durationMinutes: submission.exam.durationMinutes,
    },
    result: {
      totalScore:       submission.totalScore,
      percentage:       submission.percentage,
      grade:            submission.grade,
      isPassed:         submission.isPassed,
      mcqScore:         submission.mcqScore,
      timeTakenMinutes: submission.timeTakenMinutes,
      submittedAt:      submission.submittedAt,
      teacherNote:      submission.teacherNote,
    },
    answers: enrichedAnswers,
  };
}
