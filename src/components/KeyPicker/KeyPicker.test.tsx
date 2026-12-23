import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { KeyMode } from '@/core/music';

import type { KeyPickerProps } from './KeyPicker';
import { KeyPicker } from './KeyPicker';

function renderPicker(mode: KeyMode, props: Partial<KeyPickerProps> = {}) {
  const onPick = vi.fn<KeyPickerProps['onPick']>();
  render(
    <KeyPicker
      label="Tonalità"
      mode={mode}
      naming="solfege"
      keyName={(tonic) => `${tonic} ${mode}`}
      marks={{}}
      onPick={onPick}
      {...props}
    />,
  );
  return onPick;
}

const names = () => screen.getAllByRole('button').map((key) => key.textContent);

describe('KeyPicker', () => {
  it('offers the fifteen major keys by note, sharps first and flats last', () => {
    renderPicker('major');
    expect(names().join(' ')).toBe('Do♯ Fa♯ Do Re Mi Fa Sol La Si Do♭ Re♭ Mi♭ Sol♭ La♭ Si♭');
  });

  it('offers the fifteen minor keys', () => {
    renderPicker('minor');
    expect(names().join(' ')).toBe('Do♯ Re♯ Fa♯ Sol♯ La♯ Do Re Mi Fa Sol La Si Mi♭ La♭ Si♭');
  });

  it('reports the signature of the picked key', async () => {
    const onPick = renderPicker('minor');
    await userEvent.click(screen.getByRole('button', { name: 'Si minor' }));
    expect(onPick).toHaveBeenCalledExactlyOnceWith(2);
  });

  it('marks keys by signature', () => {
    renderPicker('major', { marks: { 1: 'wrong', 2: 'hint' } });
    expect(screen.getByRole('button', { name: 'Sol major' })).toHaveAttribute('data-mark', 'wrong');
    expect(screen.getByRole('button', { name: 'Re major' })).toHaveAttribute('data-mark', 'hint');
    expect(screen.getByRole('button', { name: 'Do major' })).not.toHaveAttribute('data-mark');
  });
});
