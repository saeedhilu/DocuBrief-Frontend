import React, { useState } from 'react';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import { DocumentItem, SummaryStyle } from '../../types/document';
import { DocumentSummary } from '../../types/summary';
import { SUMMARY_STYLE_OPTIONS } from '../../utils/constants';
import { formatDate, formatNumber } from '../../utils/formatters';
import { exportSummaryAsMarkdown } from '../../utils/pdfGenerator';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';

interface SummaryPanelProps {
  document: DocumentItem;
  summary: DocumentSummary;
  isRegenerating?: boolean;
  onRegenerate: (style: SummaryStyle) => void;
}

const SummaryPanel: React.FC<SummaryPanelProps> = ({
  document,
  summary,
  isRegenerating = false,
  onRegenerate,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const plainText = [
      document.title,
      '',
      'EXECUTIVE SUMMARY',
      summary.executiveSummary,
      '',
      'KEY TAKEAWAYS',
      ...summary.keyTakeaways.map((t) => `• ${t}`),
      '',
      'ACTION ITEMS',
      ...summary.actionItems.map((a) => `□ ${a}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard permissions error
    }
  };

  return (
    <Card padded={false} className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <SparklesIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              AI Summary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {summary.modelUsed} • {formatNumber(summary.tokensUsed)} tokens •{' '}
              {summary.processingTimeSeconds}s
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            leftIcon={
              copied ? (
                <CheckIcon className="h-4 w-4 text-emerald-500" />
              ) : (
                <ClipboardDocumentIcon className="h-4 w-4" />
              )
            }
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => exportSummaryAsMarkdown(document, summary)}
            leftIcon={<ArrowDownTrayIcon className="h-4 w-4" />}
          >
            Export .md
          </Button>
        </div>
      </div>

      {/* Style switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center gap-1.5">
          {summary.topics.map((topic) => (
            <Badge key={topic} tone="indigo">
              {topic}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="summary-style-select" className="text-xs text-slate-500 dark:text-slate-400">
            Style:
          </label>
          <select
            id="summary-style-select"
            value={document.summaryStyle}
            disabled={isRegenerating}
            onChange={(e) => onRegenerate(e.target.value as SummaryStyle)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {SUMMARY_STYLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {isRegenerating && (
            <ArrowPathIcon className="h-4 w-4 animate-spin text-indigo-600" />
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Executive Summary
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {summary.executiveSummary}
          </p>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Key Takeaways
          </h3>
          <ul className="mt-2.5 space-y-2">
            {summary.keyTakeaways.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Section Breakdown
          </h3>
          <div className="mt-2.5 space-y-3">
            {summary.sections.map((section, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {section.heading}
                  </h4>
                  <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-700">
                    {section.pageRange}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {section.content}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Action Items
          </h3>
          <ul className="mt-2.5 space-y-2">
            {summary.actionItems.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-3.5 py-2.5 text-sm text-slate-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-slate-200"
              >
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        Generated {formatDate(summary.generatedAt)}
      </div>
    </Card>
  );
};

export default SummaryPanel;
