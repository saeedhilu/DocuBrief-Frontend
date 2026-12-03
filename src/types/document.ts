export type ProcessingStage =
  | 'queued'
  | 'extracting'
  | 'chunking'
  | 'summarizing'
  | 'completed'
  | 'failed';

export type SummaryStyle = 'executive' | 'detailed' | 'bullet_points';

export interface DocumentItem {
  id: string;
  title: string;
  fileName: string;
  fileSize: number;
  pageCount: number;
  status: ProcessingStage;
  progress: number;
  stageLabel: string;
  errorMessage?: string;
  retryCount: number;
  maxRetries: number;
  ocrApplied: boolean;
  summaryStyle: SummaryStyle;
  tokensUsed: number;
  chunksProcessed: number;
  totalChunks: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface DocumentStatusResponse {
  id: string;
  status: ProcessingStage;
  progress: number;
  stageLabel: string;
  errorMessage?: string;
  retryCount: number;
  chunksProcessed: number;
  totalChunks: number;
  tokensUsed: number;
  updatedAt: string;
  completedAt?: string;
}

export interface DashboardStats {
  totalDocuments: number;
  completedDocuments: number;
  processingDocuments: number;
  failedDocuments: number;
  totalTokensUsed: number;
  totalPagesProcessed: number;
}

export interface UploadDocumentPayload {
  file: File;
  title?: string;
  summaryStyle: SummaryStyle;
  ocrFallback: boolean;
  simulateFailure?: boolean;
}
