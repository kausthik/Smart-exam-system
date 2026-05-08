import { body, param } from 'express-validator';

export const startSubmissionValidator = [
  body('examId').isMongoId().withMessage('Valid exam ID required'),
];

export const submitAnswersValidator = [
  param('id').isMongoId().withMessage('Invalid submission ID'),
  body('answers').isArray({ min: 0 }).withMessage('Answers must be an array'),
  body('answers.*.questionId').isMongoId().withMessage('Valid question ID required'),
  body('answers.*.questionType').isIn(['mcq', 'subjective']).withMessage('Invalid question type'),
  body('answers.*.selectedOptionIndex')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Option index must be a non-negative integer'),
  body('answers.*.answerText')
    .optional()
    .isString()
    .withMessage('Answer text must be a string'),
];

export const submissionIdValidator = [
  param('id').isMongoId().withMessage('Invalid submission ID'),
];
