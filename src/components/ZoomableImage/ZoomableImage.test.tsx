import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ZoomableImage } from './ZoomableImage';

// jsdom has no modal dialogs.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

describe('ZoomableImage', () => {
  it('opens on the whole screen and closes', async () => {
    render(
      <ZoomableImage
        src="/circolo.png"
        alt="Il circolo delle quinte"
        zoomLabel="Ingrandisci"
        closeLabel="Chiudi"
      />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Ingrandisci' }));
    expect(screen.getByRole('dialog', { name: 'Il circolo delle quinte' })).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Chiudi' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
