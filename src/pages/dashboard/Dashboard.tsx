import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowPathIcon,
  ArrowUpTrayIcon,
  CheckBadgeIcon,
  ClockIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import DocumentTable from '../../components/documents/DocumentTable';
import EmptyState from '../../components/data/EmptyState';
import ErrorState from '../../components/data/ErrorState';
import LoadingSkeleton from '../../components/data/LoadingSkeleton';
import StatsCard from '../../components/data/StatsCard';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { usePolling } from '../../hooks/usePolling';
import { useToast } from '../../hooks/useToast';
import { documentService } from '../../services/documentService';
import { DashboardStats, DocumentItem } from '../../types/document';
import { formatNumber } from '../../utils/formatters';
import { triggerBlobDownload } from '../../utils/pdfGenerator';

const ACTIVE_STATUSES = new Set(['queued', 'extracting', 'chunking', 'summarizing']);

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDashboard = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const [docsData, statsData] = await Promise.all([
        documentService.getDocuments(),
        documentService.getDashboardStats(),
      ]);
      setDocuments(docsData);
      setStats(statsData);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const activeJobs = documents.filter((doc) => ACTIVE_STATUSES.has(doc.status));

  usePolling(
    async () => {
      if (activeJobs.length === 0) return;
      await Promise.all(activeJobs.map((job) => documentService.getDocumentStatus(job.id)));
      await fetchDashboard(true);
    },
    activeJobs.length > 0,
  );

  const handleRetry = async (doc: DocumentItem) => {
    setRetryingId(doc.id);
    try {
      await documentService.retryDocument(doc.id);
      showToast({
        type: 'info',
        title: 'Job re-queued',
        message: `${doc.title} has been scheduled for retry.`,
      });
      await fetchDashboard(true);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Retry failed',
        message: err instanceof Error ? err.message : 'Could not retry job.',
      });
    } finally {
      setRetryingId(null);
    }
  };

  const handleDownload = async (doc: DocumentItem) => {
    setDownloadingId(doc.id);
    try {
      const blob = await documentService.getDocumentPdfBlob(doc.id);
      triggerBlobDownload(blob, doc.fileName);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Download failed',
        message: err instanceof Error ? err.message : 'Unable to download PDF.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await documentService.deleteDocument(deleteTarget.id);
      showToast({
        type: 'success',
        title: 'Document deleted',
        message: `${deleteTarget.title} was removed from your workspace.`,
      });
      setDeleteTarget(null);
      await fetchDashboard(true);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        message: err instanceof Error ? err.message : 'Unable to delete document.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const failedDocs = documents.filter((d) => d.status === 'failed');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor asynchronous PDF processing, retry transient failures, and explore AI summaries.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={() => fetchDashboard()}
            leftIcon={<ArrowPathIcon className="h-4 w-4" />}
          >
            Refresh
          </Button>
          <Link to="/upload">
            <Button
              variant="primary"
              size="md"
              leftIcon={<ArrowUpTrayIcon className="h-4 w-4" />}
            >
              Upload PDF
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <LoadingSkeleton variant="cards" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchDashboard()} />
      ) : (
        <>
          {stats && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatsCard
                label="Total Documents"
                value={stats.totalDocuments}
                subtext={`${formatNumber(stats.totalPagesProcessed)} pages processed`}
                icon={<DocumentTextIcon className="h-5 w-5" />}
                accent="indigo"
              />
              <StatsCard
                label="Completed Briefs"
                value={stats.completedDocuments}
                subtext={`${formatNumber(stats.totalTokensUsed)} AI tokens used`}
                icon={<CheckBadgeIcon className="h-5 w-5" />}
                accent="emerald"
              />
              <StatsCard
                label="Active Pipeline"
                value={stats.processingDocuments}
                subtext={
                  stats.processingDocuments > 0
                    ? 'Live polling every 1.6s'
                    : 'All queues idle'
                }
                icon={<ClockIcon className="h-5 w-5" />}
                accent="amber"
              />
              <StatsCard
                label="Failed Jobs"
                value={stats.failedDocuments}
                subtext={
                  stats.failedDocuments > 0
                    ? 'Ready for idempotent retry'
                    : 'Zero failed tasks'
                }
                icon={<ExclamationTriangleIcon className="h-5 w-5" />}
                accent="rose"
              />
            </div>
          )}

          {/* Failed Jobs Attention Banner */}
          {failedDocs.length > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/80 p-4 sm:flex-row sm:items-center dark:border-rose-900/60 dark:bg-rose-950/30">
              <div className="flex items-start gap-3">
                <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <div>
                  <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                    {failedDocs.length} background summarization{' '}
                    {failedDocs.length === 1 ? 'job needs' : 'jobs need'} attention
                  </p>
                  <p className="text-xs text-rose-700 dark:text-rose-300">
                    Failed jobs preserve extracted chunks so retrying will resume safely without duplicate work.
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="danger"
                isLoading={retryingId === failedDocs[0].id}
                onClick={() => handleRetry(failedDocs[0])}
                leftIcon={<ArrowPathIcon className="h-4 w-4" />}
              >
                Retry {failedDocs[0].title.slice(0, 20)}...
              </Button>
            </div>
          )}

          {/* Recent Documents */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Documents
              </h2>
              <Link
                to="/documents"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                View all documents →
              </Link>
            </div>

            {documents.length === 0 ? (
              <EmptyState
                title="No PDFs uploaded yet"
                description="Upload your first PDF report, contract, or research paper to generate an AI summary."
                action={
                  <Link to="/upload">
                    <Button leftIcon={<ArrowUpTrayIcon className="h-4 w-4" />}>
                      Upload first PDF
                    </Button>
                  </Link>
                }
              />
            ) : (
              <DocumentTable
                documents={documents.slice(0, 5)}
                retryingId={retryingId}
                downloadingId={downloadingId}
                onRetry={handleRetry}
                onDownload={handleDownload}
                onDeleteRequest={setDeleteTarget}
              />
            )}
          </div>
        </>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        title="Delete document?"
        description={
          deleteTarget
            ? `This permanently removes "${deleteTarget.title}" and its generated summary.`
            : undefined
        }
        onClose={() => !isDeleting && setDeleteTarget(null)}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="danger" isLoading={isDeleting} onClick={handleConfirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete this PDF from your workspace? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default Dashboard;
