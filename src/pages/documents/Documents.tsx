import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpTrayIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import DocumentTable from '../../components/documents/DocumentTable';
import EmptyState from '../../components/data/EmptyState';
import ErrorState from '../../components/data/ErrorState';
import LoadingSkeleton from '../../components/data/LoadingSkeleton';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { usePolling } from '../../hooks/usePolling';
import { useToast } from '../../hooks/useToast';
import { documentService } from '../../services/documentService';
import { DocumentItem } from '../../types/document';
import { triggerBlobDownload } from '../../utils/pdfGenerator';

type StatusFilter = 'all' | 'processing' | 'completed' | 'failed';

const ACTIVE_STATUSES = new Set(['queued', 'extracting', 'chunking', 'summarizing']);

const Documents: React.FC = () => {
  const { showToast } = useToast();

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDocuments = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const data = await documentService.getDocuments();
      setDocuments(data);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Unable to load documents.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const activeJobs = documents.filter((doc) => ACTIVE_STATUSES.has(doc.status));

  usePolling(
    async () => {
      if (activeJobs.length === 0) return;
      await Promise.all(activeJobs.map((job) => documentService.getDocumentStatus(job.id)));
      await loadDocuments(true);
    },
    activeJobs.length > 0,
  );

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesQuery =
        !searchQuery.trim() ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.fileName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesFilter =
        statusFilter === 'all' ||
        (statusFilter === 'processing' && ACTIVE_STATUSES.has(doc.status)) ||
        doc.status === statusFilter;

      return matchesQuery && matchesFilter;
    });
  }, [documents, searchQuery, statusFilter]);

  const counts = useMemo(
    () => ({
      all: documents.length,
      processing: documents.filter((d) => ACTIVE_STATUSES.has(d.status)).length,
      completed: documents.filter((d) => d.status === 'completed').length,
      failed: documents.filter((d) => d.status === 'failed').length,
    }),
    [documents],
  );

  const handleRetry = async (doc: DocumentItem) => {
    setRetryingId(doc.id);
    try {
      await documentService.retryDocument(doc.id);
      showToast({
        type: 'info',
        title: 'Retry scheduled',
        message: `${doc.title} was re-queued for processing.`,
      });
      await loadDocuments(true);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Retry failed',
        message: err instanceof Error ? err.message : 'Unable to retry job.',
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
        message: err instanceof Error ? err.message : 'Could not download PDF.',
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
        message: `"${deleteTarget.title}" was deleted.`,
      });
      setDeleteTarget(null);
      await loadDocuments(true);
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

  const filterTabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'processing', label: 'Processing', count: counts.processing },
    { key: 'completed', label: 'Completed', count: counts.completed },
    { key: 'failed', label: 'Failed', count: counts.failed },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Documents
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage uploaded PDFs, inspect background pipeline stages, and open AI summaries.
          </p>
        </div>
        <Link to="/upload">
          <Button leftIcon={<ArrowUpTrayIcon className="h-4 w-4" />}>
            Upload PDF
          </Button>
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter documents by status">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === tab.key
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold ${
                  statusFilter === tab.key
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search by title or filename..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search documents"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSkeleton variant="table" rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadDocuments()} />
      ) : filteredDocuments.length === 0 ? (
        <EmptyState
          title={
            documents.length === 0
              ? 'No documents yet'
              : 'No matching documents'
          }
          description={
            documents.length === 0
              ? 'Upload a PDF to start generating structured AI summaries.'
              : 'Try clearing your search term or switching status filters.'
          }
          action={
            documents.length === 0 ? (
              <Link to="/upload">
                <Button leftIcon={<ArrowUpTrayIcon className="h-4 w-4" />}>
                  Upload PDF
                </Button>
              </Link>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <DocumentTable
          documents={filteredDocuments}
          retryingId={retryingId}
          downloadingId={downloadingId}
          onRetry={handleRetry}
          onDownload={handleDownload}
          onDeleteRequest={setDeleteTarget}
        />
      )}

      <Modal
        open={Boolean(deleteTarget)}
        title="Delete document?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"?`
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
          This removes the PDF and its AI summary from your workspace.
        </p>
      </Modal>
    </div>
  );
};

export default Documents;
