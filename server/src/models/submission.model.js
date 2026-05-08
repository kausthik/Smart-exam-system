import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId:          { type: mongoose.Schema.Types.ObjectId, required: true },
  questionType:        { type: String, enum: ['mcq', 'subjective'] },
  // MCQ
  selectedOptionIndex: { type: Number },
  isCorrect:           { type: Boolean },
  // Subjective
  answerText:          { type: String, default: '' },
  // AI evaluation
  aiSuggestedMarks:    { type: Number },
  aiComment:           { type: String, default: '' },
  aiGrammarScore:      { type: Number },   // 0-100
  aiConceptScore:      { type: Number },   // 0-100
  aiKeywordsMatched:   [{ type: String }],
  // Teacher final decision
  marksAwarded:        { type: Number },
  teacherComment:      { type: String, default: '' },
  isReviewedByTeacher: { type: Boolean, default: false },
}, { _id: false });

const submissionSchema = new mongoose.Schema(
  {
    exam:    { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answers: [answerSchema],
    status: {
      type: String,
      enum: ['in-progress', 'submitted', 'ai-evaluated', 'teacher-reviewed', 'published'],
      default: 'in-progress',
    },
    startedAt:        { type: Date, default: Date.now },
    submittedAt:      { type: Date },
    timeTakenMinutes: { type: Number },
    // Aggregated scores
    mcqScore:    { type: Number, default: 0 },
    totalScore:  { type: Number },
    percentage:  { type: Number },
    grade:       { type: String },
    isPassed:    { type: Boolean },
    teacherNote: { type: String, default: '' },
  },
  { timestamps: true }
);

// One submission per student per exam
submissionSchema.index({ exam: 1, student: 1 }, { unique: true });

export default mongoose.model('Submission', submissionSchema);
