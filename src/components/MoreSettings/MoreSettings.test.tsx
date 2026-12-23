import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MoreSettings } from './MoreSettings';

function renderAt(wide: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: wide }));
  render(<MoreSettings label="Altre impostazioni">contenuto</MoreSettings>);
}

describe('MoreSettings', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the settings on wide screens', () => {
    renderAt(true);
    expect(screen.getByText('contenuto')).toBeVisible();
    expect(screen.queryByText('Altre impostazioni')).toBeNull();
  });

  it('folds them on narrow screens', () => {
    renderAt(false);
    expect(screen.getByText('Altre impostazioni')).toBeVisible();
    expect(screen.getByText('contenuto')).not.toBeVisible();
  });
});
