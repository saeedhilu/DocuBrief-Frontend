import React, { useEffect, useState } from 'react';
import {
  ArrowDownTrayIcon,
  DocumentTextIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { documentService } from '../../services/documentService';
import { DocumentItem } from '../../types/document';
import { formatDate, formatFileSize } from '../../utils/formatters';
import { triggerBlobDownload } from '../../utils/pdfGenerator';
import Button from '../ui/Button';
import Card from '../ui/Card';

interface PdfViewerProps {
  document: DocumentItem;
}

const PdfViewer: React.FC<PdfViewerProps> = ({ document }) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    const loadPreview = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const blob = await documentService.getDocumentPdfBlob(document.id);
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setPdfUrl(createdUrl);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load PDF preview.');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadPreview();

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [document.id]);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const blob = await documentService.getDocumentPdfBlob(document.id);
      triggerBlobDownload(blob, document.fileName);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Card padded={false} className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <DocumentTextIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              Source PDF Preview
            </h2>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {document.fileName} • {formatFileSize(document.fileSize)} • {document.pageCount} pages
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDownload}
          isLoading={isDownloading}
          leftIcon={<ArrowDownTrayIcon className="h-4 w-4" />}
        >
          Download PDF
        </Button>
      </div>

      <div className="relative flex-1 bg-slate-100 p-3 dark:bg-slate-950/60">
        {isLoading ? (
          <div className="flex h-[420px] flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Loading PDF preview...
            </p>
          </div>
        ) : error || !pdfUrl ? (
          <div className="flex h-[420px] flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
            <EyeIcon className="h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              Inline PDF preview unavailable
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {error || 'Download the PDF file directly to inspect all pages.'}
            </p>
            <Button size="sm" variant="primary" onClick={handleDownload} className="mt-4">
              Download PDF
            </Button>
          </div>
        ) : (
          <iframe
            title={`PDF preview for ${document.title}`}
            src={pdfUrl}
            className="h-[480px] w-full rounded-lg border border-slate-200 bg-white dark:border-slate-800 lg:h-[620px]"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        <span>Uploaded {formatDate(document.createdAt)}</span>
        <span>
          Chunks: {document.chunksProcessed}/{document.totalChunks}
          {document.ocrApplied ? ' • OCR enabled' : ''}
        </span>
      </div>
    </Card>
  );
};

export default PdfViewer;
