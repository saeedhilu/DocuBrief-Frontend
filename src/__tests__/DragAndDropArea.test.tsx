import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DragAndDropArea from '../components/pdf/DragAndDropArea';

describe('DragAndDropArea', () => {
  it('rejects non-PDF files and shows validation alert', () => {
    const onFileSelect = vi.fn();
    render(<DragAndDropArea selectedFile={null} onFileSelect={onFileSelect} />);

    const input = screen.getByTestId('pdf-file-input');
    const txtFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });

    fireEvent.change(input, { target: { files: [txtFile] } });

    expect(screen.getByRole('alert')).toHaveTextContent(/Only PDF files/i);
    expect(onFileSelect).toHaveBeenCalledWith(null);
  });

  it('accepts a valid PDF file and shows selected preview', () => {
    const onFileSelect = vi.fn();
    const pdfFile = new File(['%PDF-1.4 sample'], 'architecture.pdf', {
      type: 'application/pdf',
    });

    const { rerender } = render(
      <DragAndDropArea selectedFile={null} onFileSelect={onFileSelect} />,
    );

    const input = screen.getByTestId('pdf-file-input');
    fireEvent.change(input, { target: { files: [pdfFile] } });

    expect(onFileSelect).toHaveBeenCalledWith(pdfFile);

    rerender(<DragAndDropArea selectedFile={pdfFile} onFileSelect={onFileSelect} />);
    expect(screen.getByText('architecture.pdf')).toBeInTheDocument();
  });
});
