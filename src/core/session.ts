/** Pure quiz session state machine: screen, step and answers. No DOM, no storage. */
import type { Answer, AnswerValue } from './types';

export type Screen = 'intro' | 'quiz' | 'review' | 'result';

export interface SessionState {
  screen: Screen;
  step: number;
  answers: ReadonlyMap<string, AnswerValue>;
  incompleteWarning: boolean;
}

export function createSession(): SessionState {
  return { screen: 'intro', step: 0, answers: new Map(), incompleteWarning: false };
}

/** Every question in `questionIds` has an answer. */
export function allAnswered(state: SessionState, questionIds: readonly string[]): boolean {
  return questionIds.every((id) => state.answers.has(id));
}

/** Index of the first unanswered question, or -1 when all are answered. */
export function firstUnanswered(state: SessionState, questionIds: readonly string[]): number {
  return questionIds.findIndex((id) => !state.answers.has(id));
}

/** Enter the quiz at its first question. */
export function startQuiz(state: SessionState): SessionState {
  return { ...state, screen: 'quiz', step: 0 };
}

/** Record an answer; completing the quiz clears any incomplete warning. */
export function answerQuestion(
  state: SessionState,
  questionId: string,
  value: AnswerValue,
  questionIds: readonly string[],
): SessionState {
  const answers = new Map(state.answers);
  answers.set(questionId, value);
  const next = { ...state, answers };
  return allAnswered(next, questionIds) ? { ...next, incompleteWarning: false } : next;
}

export type NextOutcome = { kind: 'advanced' | 'review' | 'warn' | 'blocked'; state: SessionState };

/** Next button: advance, jump to review when complete, warn on gaps, or block on an unanswered question. */
export function nextStep(state: SessionState, questionIds: readonly string[]): NextOutcome {
  if (allAnswered(state, questionIds)) return { kind: 'review', state: openReview(state) };
  if (state.step === questionIds.length - 1) {
    return {
      kind: 'warn',
      state: { ...state, incompleteWarning: true, step: firstUnanswered(state, questionIds) },
    };
  }
  const current = questionIds[state.step];
  if (current !== undefined && !state.answers.has(current)) return { kind: 'blocked', state };
  return { kind: 'advanced', state: { ...state, step: state.step + 1 } };
}

/** Jump to the review screen. */
export function openReview(state: SessionState): SessionState {
  return { ...state, screen: 'review' };
}

/** Re-open a question from the review list. */
export function editQuestion(state: SessionState, index: number): SessionState {
  return { ...state, screen: 'quiz', step: index };
}

/** Leave review without changing the question. */
export function backToQuiz(state: SessionState): SessionState {
  return { ...state, screen: 'quiz' };
}

/** Previous question, clamped at the first one. */
export function previousStep(state: SessionState): SessionState {
  return state.step > 0 ? { ...state, step: state.step - 1 } : state;
}

export type FinishOutcome = { kind: 'warn' | 'result'; state: SessionState };

/** Finish: show the result, or jump to the first unanswered question. */
export function tryFinish(state: SessionState, questionIds: readonly string[]): FinishOutcome {
  const first = firstUnanswered(state, questionIds);
  if (first !== -1) return { kind: 'warn', state: { ...state, incompleteWarning: true, step: first } };
  return { kind: 'result', state: { ...state, incompleteWarning: false, screen: 'result' } };
}

export type OpenOutcome = { kind: 'idle' | 'result' | 'resume'; state: SessionState };

/** Open from a share hash: a complete link shows the result, a partial one resumes at the first gap. */
export function openFromHash(
  state: SessionState,
  hashAnswers: readonly Answer[],
  questionIds: readonly string[],
): OpenOutcome {
  if (hashAnswers.length === 0) return { kind: 'idle', state };
  const answers = new Map<string, AnswerValue>();
  for (const a of hashAnswers) answers.set(a.questionId, a.value);
  const next = { ...state, answers };
  if (allAnswered(next, questionIds)) return { kind: 'result', state: { ...next, screen: 'result' } };
  return { kind: 'resume', state: { ...next, screen: 'quiz', step: firstUnanswered(next, questionIds) } };
}

/** Start over from the intro screen. */
export function restart(): SessionState {
  return createSession();
}
