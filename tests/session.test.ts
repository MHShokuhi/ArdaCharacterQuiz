import { describe, it, expect } from 'vitest';
import {
  allAnswered,
  answerQuestion,
  backToQuiz,
  createSession,
  editQuestion,
  firstUnanswered,
  nextStep,
  openFromHash,
  openReview,
  previousStep,
  restart,
  startQuiz,
  tryFinish,
} from '../src/core/session';

const ids = ['q1', 'q2', 'q3'] as const;

describe('session', () => {
  it('starts at the intro with no answers', () => {
    const s = createSession();
    expect(s.screen).toBe('intro');
    expect(s.step).toBe(0);
    expect(allAnswered(s, ids)).toBe(false);
    expect(firstUnanswered(s, ids)).toBe(0);
  });

  it('advances only when the current question is answered', () => {
    let s = startQuiz(createSession());
    expect(nextStep(s, ids).kind).toBe('blocked');
    s = answerQuestion(s, 'q1', 2, ids);
    const advanced = nextStep(s, ids);
    expect(advanced.kind).toBe('advanced');
    expect(advanced.state.step).toBe(1);
  });

  it('signals finish once every question is answered', () => {
    let s = startQuiz(createSession());
    for (const id of ids) s = answerQuestion(s, id, 1, ids);
    const out = nextStep(s, ids);
    expect(out.kind).toBe('finish');
    expect(out.state.screen).toBe('quiz');
  });

  it('warns on the last question when a gap exists and jumps to the first gap', () => {
    let s = startQuiz(createSession());
    s = answerQuestion(s, 'q1', 1, ids);
    s = answerQuestion(s, 'q3', 1, ids);
    s = { ...s, step: 2 };
    const out = nextStep(s, ids);
    expect(out.kind).toBe('warn');
    expect(out.state.step).toBe(1);
    expect(out.state.incompleteWarning).toBe(true);
  });

  it('tryFinish returns the result when complete and warns otherwise', () => {
    let s = startQuiz(createSession());
    expect(tryFinish(s, ids).kind).toBe('warn');
    for (const id of ids) s = answerQuestion(s, id, -1, ids);
    const out = tryFinish(s, ids);
    expect(out.kind).toBe('result');
    expect(out.state.screen).toBe('result');
    expect(out.state.incompleteWarning).toBe(false);
  });

  it('tryFinish from review with gaps returns to the quiz at the first unanswered question', () => {
    let s = startQuiz(createSession());
    s = answerQuestion(s, 'q1', 1, ids);
    s = openReview(s);
    expect(s.screen).toBe('review');
    const out = tryFinish(s, ids);
    expect(out.kind).toBe('warn');
    expect(out.state.screen).toBe('quiz');
    expect(out.state.step).toBe(1);
    expect(out.state.incompleteWarning).toBe(true);
  });

  it('completing the last answer clears an existing warning', () => {
    let s = startQuiz(createSession());
    s = answerQuestion(s, 'q1', 1, ids);
    s = answerQuestion(s, 'q3', 1, ids);
    s = { ...s, incompleteWarning: true, step: 1 };
    s = answerQuestion(s, 'q2', 1, ids);
    expect(s.incompleteWarning).toBe(false);
  });

  it('openFromHash resumes at the first gap for a partial link', () => {
    const out = openFromHash(createSession(), [{ questionId: 'q1', value: 2 }], ids);
    expect(out.kind).toBe('resume');
    expect(out.state.screen).toBe('quiz');
    expect(out.state.step).toBe(1);
  });

  it('openFromHash goes straight to the result for a complete link', () => {
    const answers = ids.map((questionId) => ({ questionId, value: 1 as const }));
    const out = openFromHash(createSession(), answers, ids);
    expect(out.kind).toBe('result');
    expect(out.state.screen).toBe('result');
  });

  it('openFromHash is idle without answers', () => {
    expect(openFromHash(createSession(), [], ids).kind).toBe('idle');
  });

  it('review navigation: edit jumps back to the question, back keeps the step', () => {
    let s = openReview({ ...startQuiz(createSession()), step: 2 });
    s = editQuestion(s, 1);
    expect(s.screen).toBe('quiz');
    expect(s.step).toBe(1);
    expect(backToQuiz(openReview(s)).screen).toBe('quiz');
  });

  it('previousStep clamps at the first question', () => {
    const s = startQuiz(createSession());
    expect(previousStep(s).step).toBe(0);
    expect(previousStep({ ...s, step: 2 }).step).toBe(1);
  });

  it('restart returns a fresh intro session', () => {
    const s = restart();
    expect(s.screen).toBe('intro');
    expect(s.answers.size).toBe(0);
  });
});
