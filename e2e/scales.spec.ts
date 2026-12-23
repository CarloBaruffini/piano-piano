import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { feedback, pianoKeys, playPitchClass } from './helpers';

const scale = (page: Page) => page.getByTestId('scale');
const askedScale = (page: Page) => page.getByTestId('asked-scale');
const notes = (page: Page) => scale(page).locator('.vf-stavenote');

const KEY_NAMES = [
  'Do',
  'Do♯ / Re♭',
  'Re',
  'Re♯ / Mi♭',
  'Mi',
  'Fa',
  'Fa♯ / Sol♭',
  'Sol',
  'Sol♯ / La♭',
  'La',
  'La♯ / Si♭',
  'Si',
];

/** Pitch class of the note to play, exposed by the staff for tests. */
async function currentPitchClass(page: Page): Promise<number> {
  const value = await scale(page).getAttribute('data-current-pitch-class');
  if (value === null) throw new Error('No note to play');
  return Number(value);
}

/** Plays a note like the user would: the piano on screen starts from the tonic, not from C. */
async function play(page: Page, pitchClass: number, hasTouch: boolean) {
  const note = pitchClass % 12;
  if (!hasTouch) return playPitchClass(page, note, false);
  const name = KEY_NAMES[note] ?? '';
  await page
    .getByRole('group', { name: 'Tastiera' })
    .getByRole('button', { name, exact: true })
    .first()
    .tap();
}

/** Plays the next notes right, checking that each one appears on the staff. */
async function playNotes(page: Page, count: number, hasTouch: boolean, onStaff = 0) {
  for (let played = 1; played <= count; played++) {
    await play(page, await currentPitchClass(page), hasTouch);
    await expect(notes(page)).toHaveCount(onStaff + played);
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('./#/scale');
  await expect(scale(page).locator('svg')).toBeVisible();
});

test('plays a major scale, asks another one and keeps the results after a reload', async ({
  page,
  hasTouch,
}) => {
  const name = (await askedScale(page).textContent()) ?? '';
  expect(name).toMatch(/ maggiore$/);
  await expect(notes(page)).toHaveCount(0);

  await playNotes(page, 8, hasTouch);
  await expect(feedback(page)).toContainText(`✓ ${name}:`);
  await expect(scale(page).getByText('T', { exact: true })).toHaveCount(5);
  await expect(scale(page).getByText('S', { exact: true })).toHaveCount(2);

  await expect(askedScale(page)).not.toHaveText(name);
  await expect(notes(page)).toHaveCount(0);

  const results = page.getByRole('region', { name: 'Statistiche per scala' });
  await expect(results.getByRole('listitem')).toHaveCount(7);
  await page.reload();
  await expect(results.getByText('100%')).toHaveCount(1);
  await page.getByRole('button', { name: 'Azzera statistiche' }).click();
  await expect(results.getByText('100%')).toHaveCount(0);
});

test('plays the melodic scale up and down', async ({ page, hasTouch }) => {
  await page.getByRole('button', { name: 'Melodiche' }).click();
  await expect(askedScale(page)).toHaveText(/ minore melodica$/);

  await playNotes(page, 7, hasTouch);
  const leadingNote = ((await currentPitchClass(page)) + 11) % 12;
  await play(page, await currentPitchClass(page), hasTouch);
  await expect(feedback(page)).toHaveText('✓ Sei in cima: ora scendi.');
  await expect(notes(page)).toHaveCount(1);

  // Coming down, the seventh degree is no longer raised: playing the leading note is a mistake.
  await play(page, leadingNote, hasTouch);
  await expect(feedback(page)).toContainText('la melodica torna come la naturale');

  await playNotes(page, 7, hasTouch, 1);
  await expect(feedback(page)).toContainText('solo salendo');
});

test('gives the distance, then the note, without moving the piano', async ({ page, hasTouch }) => {
  await playNotes(page, 2, hasTouch);
  const target = await currentPitchClass(page);
  const position = await pianoKeys(page).first().boundingBox();

  await play(page, target + 1, hasTouch);
  await expect(feedback(page)).toContainText('Tra il II e il III grado c’è un tono.');
  await expect(page.locator('[data-hint]')).toHaveCount(0);

  await play(page, target + 1, hasTouch);
  await expect(feedback(page)).toContainText('Il III grado è');
  await expect(page.locator('[data-hint]')).toHaveAccessibleName(KEY_NAMES[target] ?? '');
  expect(await pianoKeys(page).first().boundingBox()).toEqual(position);

  await play(page, target, hasTouch);
  await expect(page.locator('[data-hint]')).toHaveCount(0);
  await expect(feedback(page)).toContainText('✓ III grado');
});

test('starts the piano from the tonic', async ({ page }) => {
  const tonic = ((await askedScale(page).textContent()) ?? '').replace(' maggiore', '');
  const names = await pianoKeys(page).evaluateAll((keys) =>
    keys.map((key) => key.getAttribute('aria-label') ?? ''),
  );
  // A black tonic has a white key before it.
  const first = names.findIndex((name) => name.split(' / ').includes(tonic));
  expect(first).toBe(tonic.includes('♭') || tonic.includes('♯') ? 1 : 0);
  expect(names[first + 12]).toBe(names[first]);
});

test('fits the scale and the piano on a phone screen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'On a computer the settings are open and the page may scroll');
  await expect(askedScale(page)).toBeInViewport({ ratio: 1 });
  await expect(scale(page)).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('group', { name: 'Tastiera' })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
});
