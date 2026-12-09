import { describe, it, expect } from 'vitest';
import { encodeAnswers, decodeAnswers, buildShareUrl, readAnswersFromHash } from '../src/core/share';
import type { Answer } from '../src/core/types';

describe('share', () => {
  const answers: Answer[] = [
    { questionId: 'amb1', value: 2 },
    { questionId: 'oath1', value: -1 },
    { questionId: 'mercy3', value: 0 },
  ];
  it('round-trips', () => {
    expect(decodeAnswers(encodeAnswers(answers))).toEqual(answers);
  });
  it('empty', () => {
    expect(decodeAnswers(encodeAnswers([]))).toEqual([]);
    expect(decodeAnswers('')).toEqual([]);
  });
  it('rejects garbage', () => {
    expect(decodeAnswers('not-base64!!!')).toEqual([]);
    expect(decodeAnswers('####')).toEqual([]);
  });
  it('rejects invalid values', () => {
    expect(decodeAnswers(encodeAnswers([{ questionId: 'x', value: 99 as 2 }]))).toEqual([]);
  });
  it('accepts only canonical integer answer tokens', () => {
    for (const invalid of ['', '1.0', '1e0', '+1', '01', '-0', '1 ', '1.5', 'foo']) {
      const encoded = encodeAnswers([{ questionId: 'x', value: invalid as unknown as 1 }]);
      expect(decodeAnswers(encoded)).toEqual([]);
    }
  });
  it('buildShareUrl + readAnswersFromHash round-trip', () => {
    const url = buildShareUrl('https://example.com/quiz', answers);
    expect(url).toContain('#a=');
    expect(readAnswersFromHash(new URL(url).hash)).toEqual(answers);
  });
  it('readAnswersFromHash empty', () => {
    expect(readAnswersFromHash('')).toEqual([]);
    expect(readAnswersFromHash('#foo')).toEqual([]);
  });
  it('unicode safe', () => {
    const a: Answer[] = [{ questionId: 'سوال۱', value: 1 }];
    expect(readAnswersFromHash('#a=' + encodeAnswers(a))).toEqual(a);
    expect(decodeAnswers(encodeAnswers(a))).toEqual(a);
  });
  it('dedupes duplicate question ids (last wins)', () => {
    const a: Answer[] = [
      { questionId: 'amb1', value: 2 },
      { questionId: 'amb1', value: -1 },
      { questionId: 'oath1', value: 0 },
    ];
    expect(decodeAnswers(encodeAnswers(a))).toEqual([
      { questionId: 'amb1', value: -1 },
      { questionId: 'oath1', value: 0 },
    ]);
  });
  it('checks validity after choosing the last duplicate occurrence', () => {
    const valid = { questionId: 'amb1', value: 1 as const };
    const invalid = { questionId: 'amb1', value: 99 as unknown as 1 };
    expect(decodeAnswers(encodeAnswers([valid, invalid]))).toEqual([]);
    expect(decodeAnswers(encodeAnswers([invalid, valid]))).toEqual([valid]);
  });
  it('buildShareUrl handles a relative base href', () => {
    const url = buildShareUrl('/quiz', answers);
    expect(url).toContain('#a=');
    expect(readAnswersFromHash(new URL(url).hash)).toEqual(answers);
  });
  it('buildShareUrl preserves other hash params', () => {
    const url = buildShareUrl('https://example.com/quiz#lang=en', answers);
    expect(url).toContain('lang=en');
    expect(url).toContain('#');
    expect(readAnswersFromHash(new URL(url).hash)).toEqual(answers);
  });
});
