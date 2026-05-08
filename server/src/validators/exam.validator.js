import { body, param } from 'express-validator';

export const createExamValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('durationMinutes')
    .isInt({ min: 5, max: 300 })
    .withMessage('Duration must be between 5 and 300 minutes'),
  body('passingMarks')
    .isFloat({ min: 0 })
    .withMessage('Passing marks must be a positive number'),
  body('questions')
    .isArray({ min: 1 })
    .withMessage('At least one question is required'),
  body('questions.*.type')
    .isIn(['mcq', 'subjective'])
    .withMessage('Question type must be mcq or subjective'),
  body('questions.*.text')
    .trim()
    .notEmpty()
    .withMessage('Question text is required'),
  body('questions.*.marks')
    .isFloat({ min: 0.5 })
    .withMessage('Marks must be at least 0.5'),
  body('questions.*.options')
    .if(body('questions.*.type').equals('mcq'))
    .isArray({ min: 2, max: 6 })
    .withMessage('MCQ must have 2–6 options'),
];

export const updateExamValidator = [
  param('id').isMongoId().withMessage('Invalid exam ID'),
  body('title').optional().trim().notEmpty(),
  body('durationMinutes').optional().isInt({ min: 5, max: 300 }),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'active', 'completed'])
    .withMessage('Invalid status'),
];

export const examIdValidator = [
  param('id').isMongoId().withMessage('Invalid exam ID'),
];
