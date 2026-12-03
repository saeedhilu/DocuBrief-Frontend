import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import ErrorState from '../../components/data/ErrorState';
import LoadingSkeleton from '../../components/data/LoadingSkeleton';
import ProcessingPipelineBadge from '../../components/documents/ProcessingPipelineBadge';
import PdfViewer from '../../components/pdf/PdfViewer';
import SummaryPanel from '../../components/summary/SummaryPanel';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { usePolling } from '../../hooks/usePolling';
import { useToast } from '../../hooks/useToast';
import { documentService } from '../../services/documentService';
import { summaryService } from '../../services/summaryService';
import { DocumentItem, ProcessingStage, SummaryStyle } from '../../types/document';
import { DocumentSummary } from '../../types/summary';

const PIPELINE_STEPS: { key: ProcessingStage; title: string }[] = [
  { key: 'queued', title: 'Queued in worker pool' },
  { key: 'extracting', title: 'Extracting text & OCR' },
  { key: 'chunking', title: 'Chunking document' },
  { key: 'summarizing', title: 'Generating AI summary' },
  { key: 'completed', title: 'Completed' },
];

const ACTIVE_STATUSES = new Set<ProcessingStage>([
  'queued',
  'extracting',
  'chunking',
  'summarizing',
]);

const SummaryViewer: React.FC = () => {
  const { docId } = useParams<{ docId: string }>();
  const { showToast } = useToast();

  const [document, setDocument] = useState<DocumentItem | null>(null);
  const [summary, setSummary] = useState<DocumentSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const loadData = useCallback(async () => {
    if (!docId) return;
    setLoading(true);
    setError(null);
    try {
      const doc = await documentService.getDocumentById(docId);
      const sum =
        doc.status === 'completed' ? await summaryService.getSummary(doc.id) : null;
      setDocument(doc);
      setSummary(sum);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load document.');
    } finally {
      setLoading(false);
    }
  }, [docId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isProcessing = Boolean(document && ACTIVE_STATUSES.has(document.status));

  usePolling(
    async () => {
      if (!document || !ACTIVE_STATUSES.has(document.status)) return;
      const statusUpdate = await documentService.getDocumentStatus(document.id);
      setDocument((prev) =>
        prev
          ? {
              ...prev,
              ...statusUpdate,
            }
          : prev,
      );

      if (statusUpdate.status === 'completed') {
        const sum = await summaryService.getSummary(document.id);
        setSummary(sum);
        showToast({
          type: 'success',
          title: 'Summary complete',
          message: `${document.title} is ready to read.`,
        });
      } else if (statusUpdate.status === 'failed') {
        showToast({
          type: 'error',
          title: 'Processing failed',
          message: statusUpdate.errorMessage || 'A worker error occurred.',
        });
      }
    },
    isProcessing,
  );

  const handleRetry = async () => {
    if (!document) return;
    setIsRetrying(true);
    try {
      const updated = await documentService.retryDocument(document.id);
      setDocument(updated);
      showToast({
        type: 'info',
        title: 'Retry started',
        message: 'Document has been re-queued in the processing pipeline.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Retry failed',
        message: err instanceof Error ? err.message : 'Unable to retry processing.',
      });
    } finally {
      setIsRetrying(false);
    }
  };

  const handleRegenerate = async (style: SummaryStyle) => {
    if (!document) return;
    setIsRegenerating(true);
    try {
      const nextSummary = await summaryService.regenerateSummary(document.id, style);
      setSummary(nextSummary);
      setDocument((prev) => (prev ? { ...prev, summaryStyle: style } : prev));
      showToast({
        type: 'success',
        title: 'Summary updated',
        message: `Regenerated using ${style.replace('_', ' ')} format.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Regeneration failed',
        message: err instanceof Error ? err.message : 'Could not regenerate summary.',
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to="/documents"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to Documents
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {document?.title || 'Document Summary'}
          </h1>
        </div>

        {document && (
          <ProcessingPipelineBadge
            status={document.status}
            progress={document.progress}
            retryCount={document.retryCount}
            showProgressBar={false}
          />
        )}
      </div>

      {loading ? (
        <LoadingSkeleton variant="summary" />
      ) : error || !document ? (
        <ErrorState
          message={error || 'Document could not be found.'}
          onRetry={loadData}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left: PDF Viewer */}
          <PdfViewer document={document} />

          {/* Right: Summary or Live Pipeline State */}
          {document.status === 'completed' && summary ? (
            <SummaryPanel
              document={document}
              summary={summary}
              isRegenerating={isRegenerating}
              onRegenerate={handleRegenerate}
            />
          ) : document.status === 'failed' ? (
            <Card className="flex flex-col justify-center">
              <div className="mx-auto max-w-md space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                  <ExclamationTriangleIcon className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Background Processing Failed
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {document.errorMessage ||
                    'An unexpected error occurred while processing this document.'}
                </p>
                <div className="rounded-lg bg-slate-50 px-4 py-2.5 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  Attempts: {document.retryCount} / {document.maxRetries} • Chunks saved:{' '}
                  {document.chunksProcessed}/{document.totalChunks}
                </div>
                <Button
                  variant="secondary"
                  isLoading={isRetrying}
                  onClick={handleRetry}
                  leftIcon={<ArrowPathIcon className="h-4 w-4" />}
                >
                  Retry Summarization Job
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="flex flex-col justify-center">
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Processing in Background
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {document.stageLabel} — your summary will appear automatically once complete.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span>Overall Progress</span>
                    <span>{document.progress}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-500 dark:bg-indigo-400"
                      style={{ width: `${document.progress}%` }}
                    />
                  </div>
                </div>

                <ol className="space-y-3">
                  {PIPELINE_STEPS.map((step, index) => {
                    const currentIdx = PIPELINE_STEPS.findIndex(
                      (s) => s.key === document.status,
                    );
                    const isDone = index < currentIdx;
                    const isCurrent = index === currentIdx;
                    return (
                      <li key={step.key} className="flex items-center gap-3">
                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            isDone
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : isCurrent
                                ? 'bg-indigo-600 text-white animate-pulse'
                                : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircleIcon className="h-4 w-4" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <span
                          className={`text-sm ${
                            isCurrent
                              ? 'font-semibold text-slate-900 dark:text-white'
                              : isDone
                                ? 'text-slate-600 dark:text-slate-300'
                                : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {step.title}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default SummaryViewer;
