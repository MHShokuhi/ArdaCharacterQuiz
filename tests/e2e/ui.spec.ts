import { test, expect, type Page } from '@playwright/test';
import { QUESTIONS } from '../../src/data/questions';
import { encodeAnswers } from '../../src/core/share';
import type { Answer, AnswerValue } from '../../src/core/types';

function answers(value: AnswerValue, count = QUESTIONS.length): Answer[] {
  return QUESTIONS.slice(0, count).map((q) => ({ questionId: q.id, value }));
}

async function openQuiz(page: Page): Promise<void> {
  await page.goto('/?lang=en');
  await page.locator('.intro .btn-primary').click();
  await expect(page.locator('.question')).toBeVisible();
}

async function answerCurrent(page: Page, value: AnswerValue = 1): Promise<void> {
  await page.locator(`.likert input[value="${value}"]`).check();
}

async function completeQuiz(page: Page, value: AnswerValue = 1): Promise<void> {
  await openQuiz(page);
  for (let i = 0; i < QUESTIONS.length; i++) {
    await answerCurrent(page, value);
    await page.locator('#quiz-next').click();
  }
  await expect(page.locator('.result-title')).toBeVisible();
}

test('quiz flow reaches a result and restart clears it', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await completeQuiz(page);

  await expect(page.locator('.match-primary .match-name')).not.toBeEmpty();
  await expect(page.locator('.axis-row')).toHaveCount(12);
  await expect(page.locator('.share')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Trait breakdown across all axes' })).toBeVisible();

  await page.locator('.restart .btn').click();
  await expect(page.locator('.intro .btn-primary')).toBeVisible();
  await expect(page.locator('.result-title')).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe('');

  expect(pageErrors).toEqual([]);
});

test('downloads the shareable PNG card', async ({ page }) => {
  await completeQuiz(page);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download shareable card', exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^arda-.+-og\.png$/);
});

test('a complete share link opens the result directly', async ({ page }) => {
  await page.goto(`/?lang=en#a=${encodeAnswers(answers(1))}`);

  await expect(page.locator('.result-title')).toBeVisible();
  await expect(page.locator('.question')).toHaveCount(0);
  await expect(page.locator('.axis-row')).toHaveCount(12);
});

test('an incomplete share link resumes at the first unanswered question', async ({ page }) => {
  await page.goto(`/?lang=en#a=${encodeAnswers(answers(1, 3))}`);

  await expect(page.locator('.question')).toBeVisible();
  await expect(page.locator('#quiz-progress-label')).toContainText('4');
  await expect(page.locator('#toast')).toContainText('incomplete');

  // The three prefilled answers are kept.
  await page.locator('#quiz-back').click();
  await expect(page.locator('.likert input[value="1"]')).toBeChecked();
});

test('finishing early jumps to the first unanswered question', async ({ page }) => {
  await openQuiz(page);
  for (let i = 0; i < QUESTIONS.length - 1; i++) {
    await answerCurrent(page);
    await page.locator('#quiz-next').click();
  }

  // On the last question with it still unanswered, finish triggers the guard.
  await page.locator('#quiz-next').click();
  await expect(page.locator('.quiz-warning')).toBeVisible();
  await expect(page.locator('#quiz-progress-label')).toContainText(String(QUESTIONS.length));

  await answerCurrent(page);
  await page.locator('#quiz-next').click();
  await expect(page.locator('.result-title')).toBeVisible();
});

test('review lets you jump back to an earlier question', async ({ page }) => {
  await openQuiz(page);
  await answerCurrent(page, 1);
  await page.locator('#quiz-next').click();
  await page.locator('#quiz-review').click();

  await expect(page.locator('.review-item')).toHaveCount(QUESTIONS.length);
  const first = page.locator('.review-item').first();
  await expect(first.locator('.review-a')).toHaveText('Agree');

  await first.click();
  await expect(page.locator('#quiz-progress-label')).toContainText('1');
  await expect(page.locator('.likert input[value="1"]')).toBeChecked();

  await page.locator('.likert input[value="2"]').check();
  await page.locator('#quiz-next').click();
  await page.locator('#quiz-review').click();
  await expect(page.locator('.review-item').first().locator('.review-a')).toHaveText('Strongly agree');
});

test('copy fallback exposes the shareable link when the clipboard is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('clipboard blocked')) },
    });
  });
  await completeQuiz(page);

  await page.getByRole('button', { name: 'Copy shareable link', exact: true }).click();
  const input = page.locator('.share-link-input');
  await expect(input).toBeVisible();
  await expect(input).toHaveValue(/#a=/);
});

test('copy shareable link copies a link that brings back the same result', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await completeQuiz(page);
  const name = (await page.locator('.match-primary .match-name').textContent())?.trim();
  expect(name).toBeTruthy();

  await page.getByRole('button', { name: 'Copy shareable link', exact: true }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('#a=');

  await page.goto(copied);
  await expect(page.locator('.result-title')).toBeVisible();
  await expect(page.locator('.question')).toHaveCount(0);
  await expect(page.locator('.match-primary .match-name')).toHaveText(name!);
});

test('social share links keep the message text before the plain site link', async ({ page }) => {
  await completeQuiz(page);

  const tg = await page.getByRole('link', { name: 'Share to Telegram', exact: true }).getAttribute('href');
  expect(tg).not.toBeNull();
  const tgParams = new URL(tg!).searchParams;
  // One text param (no separate url param, which Telegram renders above the text).
  expect(tgParams.get('url')).toBeNull();
  expect(tgParams.get('text')).toMatch(/^I am .+\nhttps?:\/\/\S+$/);
  expect(tgParams.get('text')).not.toContain('#a=');

  const x = await page.getByRole('link', { name: 'Share to Twitter', exact: true }).getAttribute('href');
  expect(x).not.toBeNull();
  const xParams = new URL(x!).searchParams;
  expect(xParams.get('text')).toMatch(/^I am /);
  expect(xParams.get('url')).toMatch(/^https?:\/\/\S+$/);
  expect(xParams.get('url')).not.toContain('#a=');
});

test('quiz nav stays on one row on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.locator('.intro .btn-primary').click();

  const boxes = [];
  for (const sel of ['#quiz-back', '#quiz-review', '#quiz-next']) {
    const box = await page.locator(sel).boundingBox();
    expect(box).not.toBeNull();
    boxes.push(box!);
  }
  const top = boxes[0]!.y;
  for (const b of boxes) expect(Math.abs(b.y - top)).toBeLessThan(2);
});

test('language toggle switches direction and persists', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('lang', 'fa');
  await expect(html).toHaveAttribute('dir', 'rtl');

  await page.locator('.lang-toggle').click();
  await expect(html).toHaveAttribute('lang', 'en');
  await expect(html).toHaveAttribute('dir', 'ltr');
  expect(new URL(page.url()).searchParams.get('lang')).toBe('en');

  // Without the query parameter the saved choice still wins.
  await page.goto('/');
  await expect(html).toHaveAttribute('lang', 'en');
  await expect(html).toHaveAttribute('dir', 'ltr');
});
