import Exam from '../models/exam.model.js';

const notFound = (msg = 'Exam not found') => {
  const e = new Error(msg); e.statusCode = 404; return e;
};
const forbidden = (msg) => {
  const e = new Error(msg); e.statusCode = 403; return e;
};

/* ── Helpers ───────────────────────────────── */

function validateMCQOptions(questions) {
  for (const q of questions) {
    if (q.type === 'mcq') {
      const correctCount = (q.options ?? []).filter((o) => o.isCorrect).length;
      if (correctCount !== 1) {
        const e = new Error(`MCQ question "${q.text.slice(0, 40)}…" must have exactly one correct option`);
        e.statusCode = 422;
        throw e;
      }
    }
  }
}

/* ── Service methods ───────────────────────── */

export async function createExam(teacherId, data) {
  validateMCQOptions(data.questions ?? []);
  const exam = await Exam.create({ ...data, teacher: teacherId });
  return exam;
}

export async function getTeacherExams(teacherId, { page = 1, limit = 12, status } = {}) {
  const filter = { teacher: teacherId, ...(status ? { status } : {}) };
  const [exams, total] = await Promise.all([
    Exam.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-questions.options.isCorrect'), // don't leak correct answers in list
    Exam.countDocuments(filter),
  ]);
  return { exams, total, page: Number(page), pages: Math.ceil(total / limit) };
}

export async function getAllExams({ page = 1, limit = 12, status, subject } = {}) {
  const filter = {
    ...(status ? { status } : {}),
    ...(subject ? { subject: new RegExp(subject, 'i') } : {}),
  };
  const [exams, total] = await Promise.all([
    Exam.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('teacher', 'name email employeeId'),
    Exam.countDocuments(filter),
  ]);
  return { exams, total, page: Number(page), pages: Math.ceil(total / limit) };
}

export async function getExamById(examId, requesterId, requesterRole) {
  const exam = await Exam.findById(examId).populate('teacher', 'name email');
  if (!exam) throw notFound();

  // Students only see published/active exams
  if (requesterRole === 'student' && !['published', 'active'].includes(exam.status)) {
    throw forbidden('This exam is not available');
  }

  // Strip correct answers for students
  if (requesterRole === 'student') {
    const stripped = exam.toObject();
    stripped.questions = stripped.questions.map((q) => ({
      ...q,
      options: q.options?.map(({ text }) => ({ text })),
      modelAnswer: undefined,
      keywords: undefined,
    }));
    return stripped;
  }

  return exam;
}

export async function updateExam(examId, teacherId, requesterRole, data) {
  const exam = await Exam.findById(examId);
  if (!exam) throw notFound();

  if (requesterRole !== 'admin' && exam.teacher.toString() !== teacherId.toString()) {
    throw forbidden('You do not own this exam');
  }

  if (exam.status === 'active') {
    throw forbidden('Cannot edit an active exam. Complete it first.');
  }

  if (data.questions) validateMCQOptions(data.questions);

  Object.assign(exam, data);
  await exam.save();
  return exam;
}

export async function deleteExam(examId, teacherId, requesterRole) {
  const exam = await Exam.findById(examId);
  if (!exam) throw notFound();

  if (requesterRole !== 'admin' && exam.teacher.toString() !== teacherId.toString()) {
    throw forbidden('You do not own this exam');
  }

  if (['active', 'completed'].includes(exam.status)) {
    throw forbidden('Cannot delete an active or completed exam');
  }

  await exam.deleteOne();
}

export async function publishExam(examId, teacherId, requesterRole) {
  const exam = await Exam.findById(examId);
  if (!exam) throw notFound();

  if (requesterRole !== 'admin' && exam.teacher.toString() !== teacherId.toString()) {
    throw forbidden('You do not own this exam');
  }

  if (exam.questions.length === 0) {
    const e = new Error('Cannot publish an exam with no questions'); e.statusCode = 422; throw e;
  }

  exam.status = 'published';
  await exam.save();
  return exam;
}

export async function getExamStats(teacherId) {
  const [total, draft, published, active, completed] = await Promise.all([
    Exam.countDocuments({ teacher: teacherId }),
    Exam.countDocuments({ teacher: teacherId, status: 'draft' }),
    Exam.countDocuments({ teacher: teacherId, status: 'published' }),
    Exam.countDocuments({ teacher: teacherId, status: 'active' }),
    Exam.countDocuments({ teacher: teacherId, status: 'completed' }),
  ]);
  return { total, draft, published, active, completed };
}


export async function getPublishedExams() {
  return await Exam.find({
    status: { $in: ['published', 'active'] },
  }).select('-questions.options.isCorrect');
}