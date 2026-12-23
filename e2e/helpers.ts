import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

/** Computer keys for pitch classes 0 (C) … 11 (B), as in src/input/computerKeyboard.ts. */
const KEY_CODES = [
  'KeyA',
  'KeyW',
  'KeyS',
  'KeyE',
  'KeyD',
  'KeyF',
  'KeyT',
  'KeyG',
  'KeyY',
  'KeyH',
  'KeyU',
  'KeyJ',
];

export const staff = (page: Page): Locator => page.getByTestId('staff');
export const feedback = (page: Page): Locator => page.locator('[aria-live="polite"]');
export const pianoKeys = (page: Page): Locator =>
  page.getByRole('group', { name: 'Tastiera' }).getByRole('button');

/** Opens the note-reading exercise. */
export async function openNoteReading(page: Page): Promise<void> {
  await page.goto('./#/lettura-note');
  await expect(staff(page).locator('.vf-stavenote').first()).toBeVisible();
}

/** Unfolds the settings that are hidden on narrow screens. */
export async function openMoreSettings(page: Page, isMobile: boolean): Promise<void> {
  if (isMobile) await page.getByText('Altre impostazioni').click();
}

/** Pitch class of the note to play, exposed by the staff for tests. */
export async function currentPitchClass(page: Page): Promise<number> {
  const value = await staff(page).getAttribute('data-current-pitch-class');
  if (value === null) throw new Error('No current note');
  return Number(value);
}

/** Plays a pitch class with the computer keyboard on desktop and by tapping on touch devices. */
export async function playPitchClass(page: Page, pitchClass: number, hasTouch: boolean) {
  if (hasTouch) {
    await pianoKeys(page).nth(pitchClass).tap();
  } else {
    await page.keyboard.press(KEY_CODES[pitchClass] ?? 'KeyA');
  }
}

/** Keys from seven flats to seven sharps. */
const MAJOR = 'Do♭ Sol♭ Re♭ La♭ Mi♭ Si♭ Fa Do Sol Re La Mi Si Fa♯ Do♯'.split(' ');
const MINOR = 'La♭ Mi♭ Si♭ Fa Do Sol Re La Mi Si Fa♯ Do♯ Sol♯ Re♯ La♯'.split(' ');

/** Names of the keys of a signature: the number of sharps, or of flats when negative. */
export const majorOf = (signature: number) => `${MAJOR[signature + 7] ?? ''} maggiore`;
export const minorOf = (signature: number) => `${MINOR[signature + 7] ?? ''} minore`;

export const keySignatureStaff = (page: Page): Locator => page.getByTestId('key-signature');

/** The signature drawn on the staff, exposed for tests as a list such as `F# C#`. */
export async function currentSignature(page: Page): Promise<number> {
  const accidentals = (await keySignatureStaff(page).getAttribute('data-accidentals')) ?? '';
  const count = accidentals === '' ? 0 : accidentals.split(' ').length;
  return accidentals.includes('b') ? -count : count;
}
