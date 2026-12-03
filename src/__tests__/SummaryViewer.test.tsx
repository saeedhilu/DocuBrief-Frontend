import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import SummaryViewer from '../pages/summary/SummaryViewer';

describe('SummaryViewer page', () => {
  it('renders the PDF preview panel and AI summary sections for a completed document', async () => {
    render(
      <MemoryRouter initialEntries={['/summary/doc_q3_finance']}>
        <ToastProvider>
          <Routes>
            <Route path="/summary/:docId" element={<SummaryViewer />} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Q3 2026 Enterprise Financial Report/i),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/Source PDF Preview/i)).toBeInTheDocument();
    expect(screen.getByText(/Executive Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Key Takeaways/i)).toBeInTheDocument();
    expect(screen.getByText(/Action Items/i)).toBeInTheDocument();
  });
});
