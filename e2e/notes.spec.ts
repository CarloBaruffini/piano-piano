import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

const heading = (page: Page, name: string, level: number) =>
  page.getByRole('heading', { name, level, exact: true });

/** Whether the page itself scrolls sideways, which on a phone hides part of the text. */
const pageOverflows = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

test('opens a topic from the home page, through the index', async ({ page }) => {
  await page.goto('./');
  const cards = page.getByRole('navigation', { name: 'Appunti ed esercizi' }).getByRole('link');
  await expect(cards.first()).toContainText('Appunti');
  await cards.first().click();

  await expect(heading(page, 'Appunti', 1)).toBeVisible();
  await page.getByRole('link', { name: 'Le alterazioni', exact: true }).click();
  await expect(page).toHaveURL(/#\/appunti\/le-alterazioni$/);
  await expect(heading(page, 'Le alterazioni', 1)).toBeInViewport();

  await page.getByRole('link', { name: 'Successivo' }).click();
  await expect(heading(page, 'Scale, intervalli e accordi', 1)).toBeInViewport();
});

test('a direct link opens a section and scrolls to it', async ({ page }) => {
  await page.goto('./#/appunti/tonalita-maggiori-e-relative-minori');
  await expect(heading(page, 'Le scale minori', 1)).toBeAttached();
  const section = heading(page, 'Tonalità maggiori e relative minori', 2);

  // The pictures above it have loaded, and it is still at the top of the screen.
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.images].every((image) => image.complete && image.width >= 0),
      ),
    )
    .toBe(true);
  await expect.poll(async () => Math.round((await section.boundingBox())?.y ?? -1)).toBe(16);
});

test('another direct link opens at the top while the app is already open', async ({ page }) => {
  await page.goto('./#/appunti/tonalita-maggiori-e-relative-minori');
  await expect(heading(page, 'Tonalità maggiori e relative minori', 2)).toBeInViewport();
  await page.evaluate(() => {
    window.location.hash = '#/appunti/le-alterazioni';
  });
  await expect(heading(page, 'Le alterazioni', 1)).toBeInViewport();
});

test('an address that no longer exists opens the index', async ({ page }) => {
  await page.goto('./#/appunti/un-titolo-cambiato');
  await expect(heading(page, 'Appunti', 1)).toBeVisible();
  await expect(page).toHaveURL(/#\/appunti$/);
});

test('links exercises and topics both ways', async ({ page }) => {
  await page.goto('./#/tonalita');
  await page
    .getByRole('navigation', { name: 'Ripassa negli appunti' })
    .getByRole('link', { name: 'Tonalità e armatura di chiave' })
    .click();
  // It opens from the top, although the link is at the bottom of the exercise.
  await expect(heading(page, 'Tonalità e armatura di chiave', 1)).toBeInViewport();

  await page
    .getByRole('navigation', { name: 'Esercitati' })
    .getByRole('link', { name: 'Armatura di chiave' })
    .click();
  await expect(heading(page, 'Armatura di chiave', 1)).toBeInViewport();
});

test('wide tables scroll in their own box', async ({ page }) => {
  await page.goto('./#/appunti/unita-di-tempo-di-battuta-e-di-suddivisione');
  await expect(page.getByRole('table')).toBeVisible();
  expect(await pageOverflows(page)).toBe(false);
});

test('a picture fits the page and opens at a readable size', async ({ page }) => {
  await page.goto('./#/appunti/il-setticlavio');
  const picture = page.getByRole('button', { name: /^Ingrandisci: Il DO centrale/ });
  await expect(picture).toBeVisible();
  expect(await pageOverflows(page)).toBe(false);

  await picture.click();
  const zoomed = page.getByRole('dialog').getByRole('img');
  await expect(zoomed).toBeVisible();
  // Its text is 24 px high in a file 1760 px wide: half of that is still easy to read.
  expect((await zoomed.boundingBox())?.width).toBeGreaterThanOrEqual(880);

  await page.getByRole('button', { name: 'Chiudi' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('works offline once installed, pictures included', async ({ page, context }) => {
  await page.goto('./');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, {
    timeout: 15_000,
  });
  await context.setOffline(true);
  await page.goto('./#/appunti/le-alterazioni');
  await page.reload();
  await expect(heading(page, 'Le alterazioni', 1)).toBeVisible();
  const picture = page.getByRole('button', { name: /^Ingrandisci/ }).getByRole('img');
  await expect
    .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await context.setOffline(false);
});
