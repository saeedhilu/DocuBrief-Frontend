import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import Documents from '../pages/documents/Documents';

function renderDocuments() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <Documents />
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('Documents page', () => {
  it('loads seeded documents and filters by failed status', async () => {
    renderDocuments();

    await waitFor(() => {
      expect(
        screen.getAllByText(/Q3 2026 Enterprise Financial Report/i).length,
      ).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('tab', { name: /Failed/i }));

    expect(
      screen.getAllByText(/Scanned Legacy Vendor Master Agreement/i).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText(/Q3 2026 Enterprise Financial Report/i)).not.toBeInTheDocument();
  });

  it('allows retrying a failed job from the table', async () => {
    renderDocuments();

    await waitFor(() => {
      expect(
        screen.getAllByText(/Scanned Legacy Vendor Master Agreement/i).length,
      ).toBeGreaterThan(0);
    });

    const retryButtons = screen.getAllByRole('button', { name: /^Retry/i });
    fireEvent.click(retryButtons[0]);

    await waitFor(() => {
      expect(screen.getAllByText(/Queued/i).length).toBeGreaterThan(0);
    });
  });

  it('shows empty state when search has no matches', async () => {
    renderDocuments();

    await waitFor(() => {
      expect(
        screen.getAllByText(/Q3 2026 Enterprise Financial Report/i).length,
      ).toBeGreaterThan(0);
    });

    fireEvent.change(screen.getByLabelText(/Search documents/i), {
      target: { value: 'nonexistent-file-xyz' },
    });

    expect(screen.getByText(/No matching documents/i)).toBeInTheDocument();
  });
});
