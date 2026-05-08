import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
  text:      { type: String, required: true },
  isCorrect: { type: Boolean, default: false },
}, { _id: false });

const questionSchema = new mongoose.Schema({
  type:        { type: String, enum: ['mcq', 'subjective'], required: true },
  text:        { type: String, required: true },
  marks:       { type: Number, required: true, default: 1 },
  options:     [optionSchema],                   // MCQ only
  modelAnswer: { type: String, default: '' },    // Subjective: teacher reference
  keywords:    [{ type: String }],               // Subjective: AI hint keywords
});

const examSchema = new mongoose.Schema(
  {
    title:               { type: String, required: true, trim: true },
    subject:             { type: String, required: true },
    description:         { type: String, default: '' },
    instructions:        { type: String, default: '' },
    teacher:             { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    questions:           [questionSchema],
    durationMinutes:     { type: Number, required: true },
    totalMarks:          { type: Number, default: 0 },
    passingMarks:        { type: Number, default: 0 },
    scheduledAt:         { type: Date },
    endsAt:              { type: Date },
    status:              { type: String, enum: ['draft','published','active','completed'], default: 'draft' },
    shuffleQuestions:    { type: Boolean, default: false },
    showResultImmediately: { type: Boolean, default: false },
    allowedStudents:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// Auto-sum marks on save
examSchema.pre('save', function (next) {
  if (this.isModified('questions')) {
    this.totalMarks = this.questions.reduce((s, q) => s + q.marks, 0);
  }
  next();
});

export default mongoose.model('Exam', examSchema);
