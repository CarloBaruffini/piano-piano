import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { KeyNamePickerProps } from './KeyNamePicker';
import { KeyNamePicker } from './KeyNamePicker';

const E = { letter: 2, accidental: 0 } as const;
const G = { letter: 4, accidental: 0 } as const;

function renderPicker(props: Partial<KeyNamePickerProps> = {}) {
  const onPick = vi.fn<KeyNamePickerProps['onPick']>();
  render(
    <KeyNamePicker
      labels={{ key: 'Key', tonic: 'Tonic', mode: 'Mode' }}
      modeNames={{ major: 'Major', minor: 'Minor' }}
      naming="solfege"
      picked={{}}
      onPick={onPick}
      {...props}
    />,
  );
  return onPick;
}

const button = (name: string) => screen.getByRole('button', { name });
const namesIn = (group: string) =>
  within(screen.getByRole('group', { name: group }))
    .getAllByRole('button')
    .map((key) => key.textContent)
    .join(' ');

describe('KeyNamePicker', () => {
  it('offers the tonics of every major and minor key, and the two modes', () => {
    renderPicker();
    expect(namesIn('Tonic')).toBe(
      'Do♯ Re♯ Fa♯ Sol♯ La♯ Do Re Mi Fa Sol La Si Do♭ Re♭ Mi♭ Sol♭ La♭ Si♭',
    );
    expect(namesIn('Mode')).toBe('Major Minor');
  });

  it('reports the tonic and the mode separately', async () => {
    const onPick = renderPicker();
    await userEvent.click(button('Mi'));
    await userEvent.click(button('Minor'));
    expect(onPick.mock.calls).toEqual([[{ tonic: E }], [{ mode: 'minor' }]]);
  });

  it('shows what is picked so far', () => {
    renderPicker({ picked: { tonic: E } });
    expect(button('Mi')).toHaveAttribute('aria-pressed', 'true');
    expect(button('Mi')).not.toHaveAttribute('data-mark');
    expect(button('Sol')).toHaveAttribute('aria-pressed', 'false');
    expect(button('Minor')).toHaveAttribute('aria-pressed', 'false');
  });

  it('marks the picked key as right once solved', () => {
    renderPicker({ picked: { tonic: E, mode: 'minor' }, solved: true });
    expect(button('Mi')).toHaveAttribute('data-mark', 'correct');
    expect(button('Minor')).toHaveAttribute('data-mark', 'correct');
    expect(button('Major')).not.toHaveAttribute('data-mark');
  });

  it('points at the parts of the right key that are still to pick', () => {
    renderPicker({ picked: { tonic: G }, hint: { tonic: G, mode: 'major' } });
    expect(button('Sol')).not.toHaveAttribute('data-mark');
    expect(button('Major')).toHaveAttribute('data-mark', 'hint');
    expect(button('Minor')).not.toHaveAttribute('data-mark');
  });
});
