import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { feedback, keySignatureStaff, majorOf, minorOf } from './helpers';

const SHARPS = ['Fa♯', 'Do♯', 'Sol♯'];
const FLATS = ['Si♭', 'Mi♭', 'La♭'];

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** The accidentals of the key asked, up to three. */
async function expectedAccidentals(page: Page): Promise<string[]> {
  const key = await page.getByTestId('asked-key').textContent();
  const signature = [-3, -2, -1, 0, 1, 2, 3].find((candidate) =>
    [majorOf(candidate), minorOf(candidate)].includes(key ?? ''),
  );
  if (signature === undefined) throw new Error(`Unexpected key: ${key ?? ''}`);
  return (signature > 0 ? SHARPS : FLATS).slice(0, Math.abs(signature));
}

async function write(page: Page, accidentals: readonly string[]) {
  for (const accidental of accidentals) await button(page, accidental).click();
}

const listed = (accidentals: readonly string[]) => accidentals.join(', ') || 'nessuna alterazione';

test.beforeEach(async ({ page }) => {
  await page.goto('./#/armatura');
  await expect(keySignatureStaff(page).locator('svg')).toBeVisible();
});

test('writes signatures in order and keeps the results after a reload', async ({ page }) => {
  await button(page, 'Entrambe').first().click();
  for (let answered = 0; answered < 3; answered++) {
    const key = (await page.getByTestId('asked-key').textContent()) ?? '';
    const accidentals = await expectedAccidentals(page);
    await write(page, accidentals);
    await expect(keySignatureStaff(page)).toHaveAttribute(
      'aria-label',
      new RegExp(`${listed(accidentals)}$`),
    );
    await button(page, 'Conferma').click();
    await expect(feedback(page)).toHaveText(`✓ ${key}: ${listed(accidentals)}`);
    await expect(page.getByTestId('asked-key')).not.toHaveText(key);
  }

  const results = page.getByRole('region', { name: 'Statistiche per tonalità' });
  await expect(results.getByRole('listitem')).toHaveCount(14);
  await page.reload();
  await expect(results.getByText('100%')).toHaveCount(3);
});

test('gives the rule, then the signature, without moving the keys', async ({ page }) => {
  const accidentals = await expectedAccidentals(page);
  const position = await button(page, 'Conferma').boundingBox();

  // Sharps and flats together are wrong for every key.
  await write(page, ['Re♯', 'Re♭']);
  await button(page, 'Conferma').click();
  await expect(feedback(page)).toContainText('solo diesis o solo bemolli');
  await write(page, ['Re♭']);
  await button(page, 'Conferma').click();
  await expect(feedback(page)).toContainText(listed(accidentals));
  expect(await button(page, 'Conferma').boundingBox()).toEqual(position);

  for (const accidental of accidentals) {
    await expect(button(page, accidental)).toHaveAttribute('data-mark', 'hint');
    await button(page, accidental).click();
  }
  await button(page, 'Conferma').click();
  await expect(feedback(page)).toContainText('✓');
});

test('fits the staff and every button on one screen', async ({ page }) => {
  await expect(page.getByTestId('asked-key')).toBeInViewport({ ratio: 1 });
  await expect(keySignatureStaff(page)).toBeInViewport({ ratio: 1 });
  await expect(button(page, 'Conferma')).toBeInViewport({ ratio: 1 });
});
