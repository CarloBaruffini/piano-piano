import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { feedback, majorOf, minorOf } from './helpers';

const bar = (page: Page) => page.getByTestId('bar');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Tonics and leading notes of the minor keys, from three flats to three sharps. */
const MINOR_TONICS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#'];
const LEADING_NOTES = ['B', 'F#', 'C#', 'G#', 'D#', 'A#', 'E#'];

/** The key of the bar, read like a student would, and its relative. */
async function readKeys(page: Page) {
  const signature = Number(await bar(page).getAttribute('data-signature'));
  const text = (await bar(page).getAttribute('data-notes')) ?? '';
  const notes = text.split(' ').map((note) => note.replace(/\d$/, ''));
  const tonic = MINOR_TONICS[signature + 3] ?? '';
  const isMinor =
    notes.includes(LEADING_NOTES[signature + 3] ?? '') ||
    (notes[0] === tonic && notes.at(-1) === tonic);
  const [major, minor] = [majorOf(signature), minorOf(signature)];
  return { text, key: isMinor ? minor : major, relative: isMinor ? major : minor };
}

/** Picks the tonic and the mode of a key such as `Mi minore`. */
async function name(page: Page, key: string) {
  const [tonic = '', mode] = key.split(' ');
  await button(page, tonic).click();
  await button(page, mode === 'minore' ? 'Minore' : 'Maggiore').click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('./#/maggiore-minore');
  await expect(bar(page).locator('.vf-stavenote').first()).toBeVisible();
});

test('names the keys of every kind of bar and keeps the results after a reload', async ({
  page,
}) => {
  for (const mode of ['Con alterazioni', 'Senza', 'Miste']) {
    await button(page, mode).click();
    const { text, key } = await readKeys(page);
    await name(page, key);
    await expect(feedback(page)).toContainText(`✓ ${key}:`);
    await expect(bar(page)).not.toHaveAttribute('data-notes', text);
    await expect(feedback(page)).toHaveText('Scegli la tonica e il modo.');
  }

  const results = page.getByRole('region', { name: 'Statistiche per armatura' });
  await expect(results.getByRole('listitem')).toHaveCount(14);
  await expect(results.getByText('100%').first()).toBeVisible();
  await page.reload();
  await expect(results.getByText('100%').first()).toBeVisible();

  await page.getByRole('button', { name: 'Azzera statistiche' }).click();
  await expect(results.getByText('100%')).toHaveCount(0);
});

test('says where to look, then the key and its proof, without moving the buttons', async ({
  page,
}) => {
  const { key, relative } = await readKeys(page);
  const position = await button(page, 'Maggiore').boundingBox();
  const greenNotes = bar(page).locator('.vf-stavenote[fill="#2e7d4f"]');

  await expect(greenNotes).toHaveCount(0);
  await name(page, relative);
  await expect(feedback(page)).toContainText('L’armatura è quella, il modo no.');
  await expect(page.locator('[data-mark]')).toHaveCount(0);

  await name(page, majorOf(6));
  await expect(feedback(page)).toContainText(`È ${key}, non ${relative}`);
  await expect(page.locator('[data-mark="hint"]')).toHaveCount(2);
  expect(await button(page, 'Maggiore').boundingBox()).toEqual(position);

  await name(page, key);
  await expect(feedback(page)).toContainText(`✓ ${key}:`);
  await expect(page.locator('[data-mark="correct"]')).toHaveCount(2);
  await expect(greenNotes).not.toHaveCount(0);
});

test('fits the bar and every button on one screen', async ({ page }) => {
  await expect(bar(page)).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('group', { name: 'Tonica' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('group', { name: 'Modo' })).toBeInViewport({ ratio: 1 });
});
