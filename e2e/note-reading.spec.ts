import { expect, test } from '@playwright/test';

import {
  currentPitchClass,
  feedback,
  openMoreSettings,
  openNoteReading,
  pianoKeys,
  playPitchClass,
  staff,
} from './helpers';

test.beforeEach(async ({ page }) => {
  await openNoteReading(page);
});

test('shows a staff with a round of notes and a 12-key piano', async ({ page, isMobile }) => {
  await expect(page.getByRole('heading', { name: 'Lettura delle note' })).toBeVisible();
  await expect(staff(page).locator('.vf-stavenote')).toHaveCount(isMobile ? 5 : 8);
  await expect(pianoKeys(page)).toHaveCount(12);
  await expect(feedback(page)).toHaveText('Suona la nota evidenziata');
});

test('completes a round and starts the next one', async ({ page, hasTouch }) => {
  const total = await staff(page).locator('.vf-stavenote').count();
  for (let played = 0; played < total; played++) {
    await expect(staff(page)).toHaveAttribute(
      'aria-label',
      new RegExp(`nota ${played + 1} di ${total}`),
    );
    await playPitchClass(page, await currentPitchClass(page), hasTouch);
  }
  await expect(feedback(page)).toHaveText(`Fatto! ${total} su ${total} al primo colpo`);
  await expect(feedback(page)).toHaveText('Suona la nota evidenziata');
  await expect(staff(page)).toHaveAttribute('aria-label', new RegExp(`nota 1 di ${total}`));

  const stats = page.getByRole('region', { name: 'Statistiche' });
  await expect(stats.getByRole('definition').first()).toHaveText(String(total));
});

test('reveals the right key after two mistakes', async ({ page, hasTouch }) => {
  const target = await currentPitchClass(page);
  const wrong = (target + 1) % 12;

  await playPitchClass(page, wrong, hasTouch);
  await expect(feedback(page)).toContainText('riprova');
  await expect(pianoKeys(page).nth(target)).not.toHaveAttribute('data-hint');

  await playPitchClass(page, wrong, hasTouch);
  await expect(feedback(page)).toContainText('la nota è');
  await expect(pianoKeys(page).nth(target)).toHaveAttribute('data-hint');

  await playPitchClass(page, target, hasTouch);
  await expect(pianoKeys(page).nth(target)).not.toHaveAttribute('data-hint');
  await expect(staff(page)).toHaveAttribute('aria-label', /nota 2 di/);
});

test('changes clef and remembers the settings after a reload', async ({ page, isMobile }) => {
  await page.getByRole('button', { name: 'Basso' }).click();
  await openMoreSettings(page, isMobile);
  await page.getByRole('switch', { name: 'Alterazioni ♯ ♭' }).check({ force: true });
  await expect(staff(page)).toHaveAttribute('aria-label', /chiave di basso/);

  await page.reload();
  await openMoreSettings(page, isMobile);
  await expect(page.getByRole('button', { name: 'Basso' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('switch', { name: 'Alterazioni ♯ ♭' })).toBeChecked();
  await expect(staff(page)).toHaveAttribute('aria-label', /chiave di basso/);
});

test('switches note names on the keys', async ({ page, isMobile }) => {
  await openMoreSettings(page, isMobile);
  await expect(pianoKeys(page).first()).toHaveAccessibleName('Do');
  await page.getByRole('button', { name: 'C D E' }).click();
  await expect(pianoKeys(page).first()).toHaveAccessibleName('C');
});

test('reads two bars after a key signature, a new one each round', async ({
  page,
  hasTouch,
  isMobile,
}) => {
  await page.getByRole('button', { name: 'Max 3' }).click();
  await expect(staff(page)).not.toHaveAttribute('data-signature', '0');
  const total = isMobile ? 6 : 8;
  await expect(staff(page).locator('.vf-stavenote')).toHaveCount(total);
  await expect(staff(page)).toHaveAttribute('aria-label', /(diesis|bemolle|bemolli), nota 1 di/);

  const signature = (await staff(page).getAttribute('data-signature')) ?? '';
  for (let played = 1; played <= total; played++) {
    await expect(staff(page)).toHaveAttribute('aria-label', new RegExp(`nota ${played} di`));
    await playPitchClass(page, await currentPitchClass(page), hasTouch);
  }
  await expect(feedback(page)).toHaveText(`Fatto! ${total} su ${total} al primo colpo`);
  await expect(staff(page)).not.toHaveAttribute('data-signature', signature);

  await page.reload();
  await expect(page.getByRole('button', { name: 'Max 3' })).toHaveAttribute('aria-pressed', 'true');
  await expect(staff(page)).not.toHaveAttribute('data-signature', '0');
});

test('recalls the key signature when it is forgotten, without moving the piano', async ({
  page,
  hasTouch,
}) => {
  await page.getByRole('button', { name: 'Max 3' }).click();
  await expect(staff(page)).not.toHaveAttribute('data-signature', '0');
  const position = await pianoKeys(page).first().boundingBox();

  // Every round has a note altered by the signature: without other accidentals, a black key.
  const isBlack = (note: number) => [1, 3, 6, 8, 10].includes(note);
  while (!isBlack(await currentPitchClass(page))) {
    const label = (await staff(page).getAttribute('aria-label')) ?? '';
    await playPitchClass(page, await currentPitchClass(page), hasTouch);
    await expect(staff(page)).not.toHaveAttribute('aria-label', label);
  }
  const signature = Number(await staff(page).getAttribute('data-signature'));
  const natural = (await currentPitchClass(page)) - Math.sign(signature);
  await playPitchClass(page, natural, hasTouch);
  await expect(feedback(page)).toContainText('controlla l’armatura di chiave');
  expect(await pianoKeys(page).first().boundingBox()).toEqual(position);
});

test('fits the staff and the piano on a phone screen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'On a computer the settings are open and the page may scroll');
  await page.getByRole('button', { name: 'Max 7' }).click();
  await expect(staff(page)).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('group', { name: 'Tastiera' })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
});

test('works offline once installed', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Service worker offline mode is tested on Chromium');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, {
    timeout: 15_000,
  });
  // Wait until the precache is complete before cutting the network.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(staff(page).locator('.vf-stavenote').first()).toBeVisible();
  await context.setOffline(false);
});
