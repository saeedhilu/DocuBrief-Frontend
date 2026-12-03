import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { DocumentItem } from '../../types/document';
import { formatFileSize, formatRelativeTime } from '../../utils/formatters';
import Button from '../ui/Button';
import ProcessingPipelineBadge from './ProcessingPipelineBadge';

interface DocumentTableProps {
  documents: DocumentItem[];
  retryingId?: string | null;
  downloadingId?: string | null;
  onRetry: (doc: DocumentItem) => void;
  onDownload: (doc: DocumentItem) => void;
  onDeleteRequest: (doc: DocumentItem) => void;
}

const DocumentTable: React.FC<DocumentTableProps> = ({
  documents,
  retryingId,
  downloadingId,
  onRetry,
  onDownload,
  onDeleteRequest,
}) => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <thead className="bg-slate-50/80 dark:bg-slate-900/80">
            <tr>
              <th
                scope="col"
                className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Document
              </th>
              <th
                scope="col"
                className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Pipeline Status
              </th>
              <th
                scope="col"
                className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Details
              </th>
              <th
                scope="col"
                className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Updated
              </th>
              <th
                scope="col"
                className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {documents.map((doc) => (
              <tr
                key={doc.id}
                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="px-6 py-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                      <DocumentTextIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 max-w-xs">
                      <Link
                        to={`/summary/${doc.id}`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                      >
                        {doc.title}
                      </Link>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {doc.fileName}
                      </p>
                      {doc.status === 'failed' && doc.errorMessage && (
                        <div className="mt-1.5 flex items-start gap-1.5 rounded-md bg-rose-50 px-2 py-1 text-[11px] text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                          <ExclamationTriangleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span className="line-clamp-2">{doc.errorMessage}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 align-top">
                  <ProcessingPipelineBadge
                    status={doc.status}
                    progress={doc.progress}
                    stageLabel={doc.stageLabel}
                    retryCount={doc.retryCount}
                  />
                </td>
                <td className="px-4 py-4 align-top text-xs text-slate-600 dark:text-slate-300">
                  <div>{formatFileSize(doc.fileSize)}</div>
                  <div className="text-slate-500 dark:text-slate-400">
                    {doc.pageCount} pages • {doc.chunksProcessed}/{doc.totalChunks} chunks
                  </div>
                </td>
                <td className="px-4 py-4 align-top text-xs text-slate-500 dark:text-slate-400">
                  {formatRelativeTime(doc.updatedAt)}
                </td>
                <td className="px-6 py-4 align-top text-right">
                  <div className="flex items-center justify-end gap-2">
                    {doc.status === 'failed' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        isLoading={retryingId === doc.id}
                        onClick={() => onRetry(doc)}
                        leftIcon={<ArrowPathIcon className="h-3.5 w-3.5" />}
                      >
                        Retry
                      </Button>
                    ) : (
                      <Link
                        to={`/summary/${doc.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <SparklesIcon className="h-3.5 w-3.5 text-indigo-500" />
                        {doc.status === 'completed' ? 'Summary' : 'Track'}
                      </Link>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Download ${doc.fileName}`}
                      isLoading={downloadingId === doc.id}
                      onClick={() => onDownload(doc)}
                      title="Download PDF"
                    >
                      <ArrowDownTrayIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete ${doc.title}`}
                      onClick={() => onDeleteRequest(doc)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      title="Delete document"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-slate-200 md:hidden dark:divide-slate-800">
        {documents.map((doc) => (
          <div key={doc.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  to={`/summary/${doc.id}`}
                  className="block truncate text-sm font-semibold text-slate-900 dark:text-white"
                >
                  {doc.title}
                </Link>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {doc.fileName} • {formatFileSize(doc.fileSize)} • {doc.pageCount}p
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-slate-400">
                {formatRelativeTime(doc.updatedAt)}
              </span>
            </div>

            <ProcessingPipelineBadge
              status={doc.status}
              progress={doc.progress}
              stageLabel={doc.stageLabel}
              retryCount={doc.retryCount}
            />

            {doc.status === 'failed' && doc.errorMessage && (
              <div className="flex items-start gap-1.5 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{doc.errorMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {doc.status === 'failed' ? (
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={retryingId === doc.id}
                  onClick={() => onRetry(doc)}
                  leftIcon={<ArrowPathIcon className="h-3.5 w-3.5" />}
                >
                  Retry Job
                </Button>
              ) : (
                <Link
                  to={`/summary/${doc.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  <SparklesIcon className="h-3.5 w-3.5" />
                  {doc.status === 'completed' ? 'View Summary' : 'View Progress'}
                </Link>
              )}
              <Button
                size="sm"
                variant="outline"
                isLoading={downloadingId === doc.id}
                onClick={() => onDownload(doc)}
                leftIcon={<ArrowDownTrayIcon className="h-3.5 w-3.5" />}
              >
                PDF
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDeleteRequest(doc)}
                className="ml-auto text-rose-600"
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DocumentTable;
