import { expect, test } from '@playwright/test';

test('opens each exercise from the home page and comes back', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Piano Piano' })).toBeVisible();

  for (const name of [
    'Lettura delle note',
    'Suona la scala',
    'Tonalità',
    'Armatura di chiave',
    'Maggiore o minore?',
  ]) {
    await page
      .getByRole('link')
      .filter({ has: page.getByText(name, { exact: true }) })
      .click();
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
    await page.getByRole('link', { name: 'Esercizi' }).click();
    await expect(page.getByRole('heading', { name: 'Piano Piano' })).toBeVisible();
  }
});
