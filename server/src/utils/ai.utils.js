/**
 * ai.utils.js
 * Pure wrapper around the Anthropic API.
 * No Express, no Mongoose — just fetch + parse.
 * Called only by ai.service.js
 */

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

/**
 * Evaluate a single subjective answer.
 *
 * @param {object} opts
 * @param {string} opts.questionText    - the exam question
 * @param {string} opts.modelAnswer     - teacher's reference answer
 * @param {string[]} opts.keywords      - hint keywords teacher provided
 * @param {string} opts.studentAnswer   - what the student wrote
 * @param {number} opts.maxMarks        - max marks for this question
 *
 * @returns {Promise<{
 *   suggestedMarks: number,
 *   comment: string,
 *   grammarScore: number,
 *   conceptScore: number,
 *   keywordsMatched: string[],
 *   reasoning: string
 * }>}
 */
export async function evaluateSubjectiveAnswer({
  questionText,
  modelAnswer,
  keywords = [],
  studentAnswer,
  maxMarks,
}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set in environment');

  const systemPrompt = `You are an expert academic evaluator assisting teachers in an examination system.
Your job is to evaluate a student's subjective answer fairly, consistently, and constructively.
You MUST respond with a valid JSON object only — no markdown, no explanation outside the JSON.`;

  const userPrompt = `Evaluate the following student answer and return a JSON object.

QUESTION:
${questionText}

MODEL ANSWER (teacher's reference):
${modelAnswer || '(No model answer provided — use your knowledge to evaluate)'}

KEYWORDS TO CHECK FOR:
${keywords.length > 0 ? keywords.join(', ') : '(none specified)'}

STUDENT'S ANSWER:
${studentAnswer || '(No answer provided)'}

MAXIMUM MARKS: ${maxMarks}

Return ONLY a JSON object with these exact keys:
{
  "suggestedMarks": <number between 0 and ${maxMarks}, can be decimal like 3.5>,
  "comment": "<constructive feedback in 1-3 sentences, mention what was good and what was missing>",
  "grammarScore": <integer 0-100 reflecting language quality>,
  "conceptScore": <integer 0-100 reflecting conceptual accuracy>,
  "keywordsMatched": [<list of keywords from the provided list that appeared or were implied in the student answer>],
  "reasoning": "<brief internal reasoning for the mark awarded, 1-2 sentences>"
}

Rules:
- If the student wrote nothing or only irrelevant content, suggestedMarks = 0
- Be fair but strict — partial credit for partially correct answers
- grammarScore reflects spelling, grammar, and clarity
- conceptScore reflects accuracy of concepts regardless of grammar
- Only include keywords in keywordsMatched that were genuinely addressed`;

  const response = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Anthropic API error ${response.status}: ${errorBody}`);
  }

  const data = await response.json();
  const raw = data.content?.[0]?.text ?? '';

  try {
    // Strip any accidental markdown fences
    const clean = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    // Clamp and validate
    return {
      suggestedMarks:  Math.min(maxMarks, Math.max(0, Number(parsed.suggestedMarks) || 0)),
      comment:         String(parsed.comment || ''),
      grammarScore:    Math.min(100, Math.max(0, Number(parsed.grammarScore) || 0)),
      conceptScore:    Math.min(100, Math.max(0, Number(parsed.conceptScore) || 0)),
      keywordsMatched: Array.isArray(parsed.keywordsMatched) ? parsed.keywordsMatched : [],
      reasoning:       String(parsed.reasoning || ''),
    };
  } catch {
    throw new Error(`Failed to parse AI response: ${raw}`);
  }
}

/**
 * Evaluate all subjective answers in a submission in parallel (with concurrency cap).
 *
 * @param {Array}  subjectiveAnswers  - array of { answer, question } pairs
 * @param {number} concurrency        - max parallel API calls (default 3)
 */
export async function evaluateAllSubjective(subjectiveAnswers, concurrency = 3) {
  const results = new Array(subjectiveAnswers.length);

  // Process in chunks to avoid rate limits
  for (let i = 0; i < subjectiveAnswers.length; i += concurrency) {
    const chunk = subjectiveAnswers.slice(i, i + concurrency);
    const chunkResults = await Promise.allSettled(
      chunk.map(({ answer, question }) =>
        evaluateSubjectiveAnswer({
          questionText:  question.text,
          modelAnswer:   question.modelAnswer ?? '',
          keywords:      question.keywords ?? [],
          studentAnswer: answer.answerText ?? '',
          maxMarks:      question.marks,
        })
      )
    );
    chunkResults.forEach((result, j) => {
      results[i + j] = result.status === 'fulfilled'
        ? { success: true, data: result.value }
        : { success: false, error: result.reason?.message ?? 'Unknown error' };
    });
  }

  return results;
}
