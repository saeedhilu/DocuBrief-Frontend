import React from 'react';
import { ProcessingStage } from '../../types/document';
import Badge, { BadgeTone } from '../ui/Badge';

interface ProcessingPipelineBadgeProps {
  status: ProcessingStage;
  progress?: number;
  stageLabel?: string;
  retryCount?: number;
  showProgressBar?: boolean;
}

const STAGE_META: Record<ProcessingStage, { label: string; tone: BadgeTone; active: boolean }> = {
  queued: { label: 'Queued', tone: 'neutral', active: true },
  extracting: { label: 'Extracting', tone: 'info', active: true },
  chunking: { label: 'Chunking', tone: 'indigo', active: true },
  summarizing: { label: 'Summarizing', tone: 'warning', active: true },
  completed: { label: 'Completed', tone: 'success', active: false },
  failed: { label: 'Failed', tone: 'danger', active: false },
};

const ProcessingPipelineBadge: React.FC<ProcessingPipelineBadgeProps> = ({
  status,
  progress = 0,
  stageLabel,
  retryCount = 0,
  showProgressBar = true,
}) => {
  const meta = STAGE_META[status];

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone={meta.tone} dot pulse={meta.active}>
          {meta.label}
        </Badge>
        {retryCount > 0 && (
          <Badge tone={status === 'failed' ? 'danger' : 'warning'}>
            Retry #{retryCount}
          </Badge>
        )}
      </div>

      {showProgressBar && meta.active && (
        <div className="w-40 max-w-full space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-400"
              style={{ width: `${Math.max(8, progress)}%` }}
            />
          </div>
          {stageLabel && (
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {stageLabel} ({progress}%)
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProcessingPipelineBadge;
