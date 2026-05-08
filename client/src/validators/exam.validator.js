import { z } from 'zod';

const optionSchema = z.object({
  text:      z.string().min(1, 'Option text required'),
  isCorrect: z.boolean().default(false),
});

const questionSchema = z.discriminatedUnion('type', [
  z.object({
    type:    z.literal('mcq'),
    text:    z.string().min(1, 'Question text required'),
    marks:   z.coerce.number().min(0.5, 'Min 0.5 marks'),
    options: z.array(optionSchema).min(2, 'At least 2 options').max(6, 'Max 6 options'),
  }),
  z.object({
    type:        z.literal('subjective'),
    text:        z.string().min(1, 'Question text required'),
    marks:       z.coerce.number().min(0.5, 'Min 0.5 marks'),
    modelAnswer: z.string().optional(),
    keywords:    z.array(z.string()).optional(),
  }),
]);

export const examSchema = z.object({
  title:           z.string().min(3, 'Title must be 3+ characters'),
  subject:         z.string().min(1, 'Subject is required'),
  description:     z.string().optional(),
  instructions:    z.string().optional(),
  durationMinutes: z.coerce.number().int().min(5, 'Min 5 minutes').max(300, 'Max 300 minutes'),
  passingMarks:    z.coerce.number().min(0, 'Must be 0 or more'),
  scheduledAt:     z.string().optional(),
  shuffleQuestions: z.boolean().default(false),
  showResultImmediately: z.boolean().default(false),
  questions:       z.array(questionSchema).min(1, 'Add at least one question'),
});

/** Validate MCQ has exactly one correct option */
export function validateMCQCorrectOptions(questions) {
  const errors = {};
  questions.forEach((q, i) => {
    if (q.type === 'mcq') {
      const correct = (q.options ?? []).filter((o) => o.isCorrect).length;
      if (correct === 0) errors[`questions.${i}`] = 'Mark one correct option';
      if (correct > 1)  errors[`questions.${i}`] = 'Only one option can be correct';
    }
  });
  return errors;
}
