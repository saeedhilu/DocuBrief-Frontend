import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircleIcon, CpuChipIcon, SparklesIcon } from '@heroicons/react/24/outline';
import DragAndDropArea from '../../components/pdf/DragAndDropArea';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { useToast } from '../../hooks/useToast';
import { documentService } from '../../services/documentService';
import { settingsService } from '../../services/settingsService';
import { SummaryStyle } from '../../types/document';
import { SUMMARY_STYLE_OPTIONS } from '../../utils/constants';

const Upload: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [summaryStyle, setSummaryStyle] = useState<SummaryStyle>('executive');
  const [ocrFallback, setOcrFallback] = useState(true);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    settingsService
      .getSettings()
      .then((prefs) => {
        setSummaryStyle(prefs.defaultSummaryStyle);
        setOcrFallback(prefs.ocrFallbackEnabled);
      })
      .catch(() => {
        // use defaults
      });
  }, []);

  const handleFileSelect = (nextFile: File | null) => {
    setFile(nextFile);
    setError(null);
    if (nextFile && !title) {
      setTitle(nextFile.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
    }
    if (!nextFile) {
      setTitle('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file to upload.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    setUploadProgress(10);

    try {
      const created = await documentService.uploadDocument(
        {
          file,
          title,
          summaryStyle,
          ocrFallback,
          simulateFailure,
        },
        (pct) => setUploadProgress(pct),
      );

      showToast({
        type: 'success',
        title: 'PDF queued for processing',
        message: `${created.title} is now entering the extraction pipeline.`,
      });

      navigate(`/summary/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
      showToast({
        type: 'error',
        title: 'Upload failed',
        message: err instanceof Error ? err.message : 'Unable to upload document.',
      });
      setUploadProgress(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Upload PDF Document
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Drop a PDF to start non-blocking text extraction, semantic chunking, and AI summarization.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <DragAndDropArea
              selectedFile={file}
              onFileSelect={handleFileSelect}
              uploadProgress={uploadProgress}
              disabled={isSubmitting}
            />

            <Input
              label="Document Title"
              placeholder="e.g., Q4 Architecture Review"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              hint="Defaults to the PDF file name if left blank."
              disabled={isSubmitting}
            />

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                AI Summary Format
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {SUMMARY_STYLE_OPTIONS.map((option) => {
                  const selected = summaryStyle === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setSummaryStyle(option.value)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-400 dark:bg-indigo-950/40'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                      }`}
                    >
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {option.label}
                      </span>
                      <span className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={ocrFallback}
                  onChange={(e) => setOcrFallback(e.target.checked)}
                  disabled={isSubmitting}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Enable OCR fallback for scanned pages
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Automatically applies optical character recognition when embedded text is missing.
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 border-t border-slate-200 pt-3 dark:border-slate-700/70">
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={(e) => setSimulateFailure(e.target.checked)}
                  disabled={isSubmitting}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Simulate transient job failure (demo)
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Test failed job indicators and idempotent Retry recovery in the pipeline.
                  </p>
                </div>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => navigate('/documents')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                disabled={!file}
                leftIcon={<SparklesIcon className="h-4 w-4" />}
              >
                Upload & Summarize
              </Button>
            </div>
          </form>
        </Card>

        {/* Pipeline Info Sidebar */}
        <Card className="h-fit space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <CpuChipIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>How DocuBrief Processes PDFs</span>
          </div>
          <ol className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
            {[
              'Validates PDF file signature and size constraints.',
              'Schedules an asynchronous Celery worker task via Redis.',
              'Extracts text with PyMuPDF (plus OCR fallback if scanned).',
              'Splits long documents into token-safe semantic chunks.',
              'Aggregates chunk insights into your final AI summary.',
            ].map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
};

export default Upload;
