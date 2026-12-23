import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { Spelling } from '@/core/music';

import type { AccidentalPickerProps } from './AccidentalPicker';
import { AccidentalPicker } from './AccidentalPicker';

const F_SHARP: Spelling = { letter: 3, accidental: 1 };
const C_SHARP: Spelling = { letter: 0, accidental: 1 };

function renderPicker(props: Partial<AccidentalPickerProps> = {}) {
  const onToggle = vi.fn<AccidentalPickerProps['onToggle']>();
  render(
    <AccidentalPicker
      label="Alterazioni"
      naming="solfege"
      entered={[]}
      onToggle={onToggle}
      {...props}
    />,
  );
  return onToggle;
}

const key = (name: string) => screen.getByRole('button', { name });

describe('AccidentalPicker', () => {
  it('offers sharps and flats in the order of the notes', () => {
    renderPicker();
    expect(
      screen
        .getAllByRole('button')
        .map((button) => button.textContent)
        .join(' '),
    ).toBe('Do♯ Re♯ Mi♯ Fa♯ Sol♯ La♯ Si♯ Do♭ Re♭ Mi♭ Fa♭ Sol♭ La♭ Si♭');
  });

  it('reports the accidental pressed', async () => {
    const onToggle = renderPicker();
    await userEvent.click(key('Si♭'));
    expect(onToggle).toHaveBeenCalledExactlyOnceWith({ letter: 6, accidental: -1 });
  });

  it('shows what was entered, the next one to enter and the right answer', () => {
    renderPicker({ entered: [F_SHARP], hint: C_SHARP });
    expect(key('Fa♯')).toHaveAttribute('aria-pressed', 'true');
    expect(key('Do♯')).toHaveAttribute('aria-pressed', 'false');
    expect(key('Do♯')).toHaveAttribute('data-mark', 'hint');
  });

  it('marks the entered accidentals as right once solved', () => {
    renderPicker({ entered: [F_SHARP], solved: true });
    expect(key('Fa♯')).toHaveAttribute('data-mark', 'correct');
    expect(key('Do♯')).not.toHaveAttribute('data-mark');
  });
});
