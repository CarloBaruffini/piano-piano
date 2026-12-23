import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import {
  currentSignature,
  feedback,
  keySignatureStaff as staff,
  majorOf,
  minorOf,
} from './helpers';

const pick = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('./#/tonalita');
  await expect(staff(page).locator('svg')).toBeVisible();
});

test('recognises major keys and keeps the results after a reload', async ({ page }) => {
  for (let answered = 0; answered < 3; answered++) {
    const signature = await currentSignature(page);
    await pick(page, majorOf(signature));
    await expect(feedback(page)).toHaveText(`✓ ${majorOf(signature)}`);
    await expect(feedback(page)).toHaveText('Qual è la tonalità maggiore?');
    // The next question is never the same signature.
    expect(await currentSignature(page)).not.toBe(signature);
  }

  const results = page.getByRole('region', { name: 'Statistiche per armatura' });
  await expect(results.getByRole('listitem')).toHaveCount(7);
  await expect(results.getByText('100%').first()).toBeVisible();
  await page.reload();
  await expect(results.getByText('100%').first()).toBeVisible();

  await page.getByRole('button', { name: 'Azzera statistiche' }).click();
  await expect(results.getByText('100%')).toHaveCount(0);
});

test('gives the rule, then the answer, without moving the keys', async ({ page }) => {
  const signature = await currentSignature(page);
  const right = page.getByRole('button', { name: majorOf(signature), exact: true });
  const position = await right.boundingBox();

  await pick(page, majorOf(6));
  await expect(feedback(page)).toContainText('✗ Non è Fa♯ maggiore.');
  await expect(right).not.toHaveAttribute('data-mark');

  await pick(page, majorOf(-6));
  await expect(feedback(page)).toContainText(majorOf(signature));
  await expect(right).toHaveAttribute('data-mark', 'hint');
  expect(await right.boundingBox()).toEqual(position);

  await right.click();
  await expect(feedback(page)).toHaveText(`✓ ${majorOf(signature)}`);
});

test('asks for the major key and then its relative minor', async ({ page }) => {
  await page.getByRole('button', { name: 'Relative' }).click();
  await expect(feedback(page)).toHaveText('Prima la tonalità maggiore…');
  const signature = await currentSignature(page);

  await pick(page, majorOf(signature));
  await expect(feedback(page)).toContainText('E la sua relativa minore?');
  await pick(page, minorOf(signature));
  await expect(feedback(page)).toHaveText(`✓ ${majorOf(signature)}, ${minorOf(signature)}`);
});

test('fits the signature and every key on one screen', async ({ page }) => {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await expect(staff(page)).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('group', { name: 'Tonalità maggiori' })).toBeInViewport({ ratio: 1 });
});
