/**
 * Grade a single MCQ answer.
 * Returns { isCorrect, marksAwarded }
 */
export function gradeMCQ(question, selectedOptionIndex) {
  if (selectedOptionIndex == null || selectedOptionIndex < 0) {
    return { isCorrect: false, marksAwarded: 0 };
  }
  const option = question.options?.[selectedOptionIndex];
  const isCorrect = option?.isCorrect === true;
  return { isCorrect, marksAwarded: isCorrect ? question.marks : 0 };
}

/**
 * Calculate letter grade from percentage.
 */
export function calculateGrade(percentage) {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
}

/**
 * Aggregate MCQ score from graded answers.
 */
export function aggregateMCQScore(answers) {
  return answers
    .filter((a) => a.questionType === 'mcq')
    .reduce((sum, a) => sum + (a.marksAwarded ?? 0), 0);
}
