import {
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '../types/auth';
import {
  DashboardStats,
  DocumentItem,
  DocumentStatusResponse,
  ProcessingStage,
  SummaryStyle,
  UploadDocumentPayload,
} from '../types/document';
import { UserSettings } from '../types/settings';
import { DocumentSummary } from '../types/summary';
import { STORAGE_KEYS } from '../utils/constants';
import { createSamplePdfBlob } from '../utils/pdfGenerator';

const STAGE_SEQUENCE: {
  stage: ProcessingStage;
  progress: number;
  label: string;
}[] = [
  { stage: 'queued', progress: 12, label: 'Queued in Celery worker pool' },
  { stage: 'extracting', progress: 38, label: 'Extracting text with PyMuPDF' },
  { stage: 'chunking', progress: 64, label: 'Splitting document into semantic chunks' },
  { stage: 'summarizing', progress: 86, label: 'Aggregating AI chunk summaries' },
  { stage: 'completed', progress: 100, label: 'Summary ready' },
];

const DEFAULT_USER: User = {
  id: 'usr_docubrief_01',
  name: 'Alex Morgan',
  email: 'alex@docubrief.ai',
  organization: 'DocuBrief Labs',
  role: 'Product Architect',
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(),
};

const DEFAULT_SETTINGS: UserSettings = {
  defaultSummaryStyle: 'executive',
  ocrFallbackEnabled: true,
  emailNotifications: true,
  autoRetryTransientErrors: true,
  theme: 'light',
};

const nowMinusMinutes = (mins: number) =>
  new Date(Date.now() - mins * 60 * 1000).toISOString();

const SEED_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc_q3_finance',
    title: 'Q3 2026 Enterprise Financial Report',
    fileName: 'Q3_2026_Financial_Report.pdf',
    fileSize: 3_420_160,
    pageCount: 28,
    status: 'completed',
    progress: 100,
    stageLabel: 'Summary ready',
    retryCount: 0,
    maxRetries: 3,
    ocrApplied: false,
    summaryStyle: 'executive',
    tokensUsed: 18_420,
    chunksProcessed: 14,
    totalChunks: 14,
    createdAt: nowMinusMinutes(180),
    updatedAt: nowMinusMinutes(176),
    completedAt: nowMinusMinutes(176),
  },
  {
    id: 'doc_dist_sys',
    title: 'Distributed Systems Architecture Whitepaper',
    fileName: 'Distributed_Systems_Whitepaper.pdf',
    fileSize: 5_890_240,
    pageCount: 42,
    status: 'completed',
    progress: 100,
    stageLabel: 'Summary ready',
    retryCount: 0,
    maxRetries: 3,
    ocrApplied: false,
    summaryStyle: 'detailed',
    tokensUsed: 27_910,
    chunksProcessed: 21,
    totalChunks: 21,
    createdAt: nowMinusMinutes(1440),
    updatedAt: nowMinusMinutes(1432),
    completedAt: nowMinusMinutes(1432),
  },
  {
    id: 'doc_security_audit',
    title: 'Cloud Infrastructure Security Audit 2026',
    fileName: 'Cloud_Security_Audit_2026.pdf',
    fileSize: 2_145_920,
    pageCount: 19,
    status: 'extracting',
    progress: 38,
    stageLabel: 'Extracting text with PyMuPDF',
    retryCount: 0,
    maxRetries: 3,
    ocrApplied: false,
    summaryStyle: 'executive',
    tokensUsed: 4_120,
    chunksProcessed: 4,
    totalChunks: 10,
    createdAt: nowMinusMinutes(3),
    updatedAt: nowMinusMinutes(1),
  },
  {
    id: 'doc_vendor_scan',
    title: 'Scanned Legacy Vendor Master Agreement',
    fileName: 'Vendor_MSA_Scanned_2025.pdf',
    fileSize: 8_412_800,
    pageCount: 34,
    status: 'failed',
    progress: 64,
    stageLabel: 'AI API rate limit exceeded',
    errorMessage:
      'External AI provider returned HTTP 429 during chunk 11/17 after exponential backoff. Click Retry to resume idempotently.',
    retryCount: 2,
    maxRetries: 3,
    ocrApplied: true,
    summaryStyle: 'bullet_points',
    tokensUsed: 9_650,
    chunksProcessed: 10,
    totalChunks: 17,
    createdAt: nowMinusMinutes(52),
    updatedAt: nowMinusMinutes(49),
  },
];

const SEED_SUMMARIES: Record<string, DocumentSummary> = {
  doc_q3_finance: {
    documentId: 'doc_q3_finance',
    executiveSummary:
      'Total Q3 2026 recurring revenue grew 34% YoY to $48.2M, driven by enterprise seat expansion and 98.4% gross retention. Operating margin improved by 410 bps as infrastructure unit costs dropped 19% following the asynchronous worker migration.',
    keyTakeaways: [
      'Annual Recurring Revenue (ARR) reached $194.6M with 126% net dollar retention across enterprise accounts.',
      'Cloud compute efficiency improved 19% due to batched Celery worker scheduling and prompt caching.',
      'EMEA expansion contributed 28% of net-new bookings, outperforming initial Q3 guidance by $3.1M.',
      'Free cash flow turned positive at $6.4M, supporting debt-free Q4 R&D hiring.',
    ],
    sections: [
      {
        heading: 'Revenue & Segment Performance',
        pageRange: 'pp. 1-9',
        content:
          'Enterprise tier subscriptions accounted for 71% of total bookings. Self-serve conversions increased 22% QoQ following the streamlined PDF onboarding experience.',
      },
      {
        heading: 'Infrastructure & AI Unit Economics',
        pageRange: 'pp. 10-18',
        content:
          'Chunk-based summarization with adaptive token budgets reduced external LLM spend per document by 24% while preserving citation accuracy.',
      },
      {
        heading: 'Q4 Outlook & Capital Allocation',
        pageRange: 'pp. 19-28',
        content:
          'Management raised full-year guidance by 4% and allocated $4.5M toward multi-region OCR compliance pipelines.',
      },
    ],
    actionItems: [
      'Approve Q4 EMEA enterprise sales headcount expansion before November 15.',
      'Finalize SOC 2 Type II audit evidence export for top 10 banking prospects.',
      'Roll out token usage alerting thresholds to workspace admins.',
    ],
    topics: ['Financials', 'ARR Growth', 'Unit Economics', 'Q4 Guidance'],
    modelUsed: 'docubrief-llm-v2',
    tokensUsed: 18_420,
    processingTimeSeconds: 14.8,
    generatedAt: nowMinusMinutes(176),
  },
  doc_dist_sys: {
    documentId: 'doc_dist_sys',
    executiveSummary:
      'This whitepaper details fault-tolerant task orchestration patterns using PostgreSQL transactional outboxes, Redis queues, and idempotent Celery workers. It demonstrates how bounded retries with jitter eliminate thundering-herd failures against rate-limited AI APIs.',
    keyTakeaways: [
      'PostgreSQL remains the single source of truth for state transitions, preventing split-brain job statuses.',
      'Idempotency keys per document chunk prevent duplicate token charges during worker restarts.',
      'Exponential backoff with full jitter cuts retry collision probability by over 80% under provider throttling.',
    ],
    sections: [
      {
        heading: 'Control Plane vs. Execution Plane',
        pageRange: 'pp. 1-14',
        content:
          'Separating HTTP ingestion from Celery workers keeps API p99 latency under 85ms regardless of document page count.',
      },
      {
        heading: 'Failure Modes & Idempotent Recovery',
        pageRange: 'pp. 15-31',
        content:
          'Every chunk processing step records deterministic checksums so partial failures resume from the last committed chunk.',
      },
      {
        heading: 'Observability & Token Accounting',
        pageRange: 'pp. 32-42',
        content:
          'Structured telemetry correlates queue wait times, OCR fallback triggers, and per-tenant token consumption.',
      },
    ],
    actionItems: [
      'Adopt deterministic chunk checksums across all asynchronous extraction workers.',
      'Expose Retry-After header propagation in worker telemetry dashboards.',
    ],
    topics: ['Distributed Systems', 'Celery', 'Idempotency', 'Rate Limiting'],
    modelUsed: 'docubrief-llm-v2',
    tokensUsed: 27_910,
    processingTimeSeconds: 21.3,
    generatedAt: nowMinusMinutes(1432),
  },
};

const uploadedBlobStore = new Map<string, Blob>();
const scheduledFailureIds = new Set<string>();

export const delay = (ms = 320) => new Promise((resolve) => setTimeout(resolve, ms));

function loadDocs(): DocumentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.mockDocs);
    if (raw) {
      const parsed = JSON.parse(raw) as DocumentItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage corruption
  }
  localStorage.setItem(STORAGE_KEYS.mockDocs, JSON.stringify(SEED_DOCUMENTS));
  return [...SEED_DOCUMENTS];
}

function saveDocs(docs: DocumentItem[]): void {
  localStorage.setItem(STORAGE_KEYS.mockDocs, JSON.stringify(docs));
}

function loadSummaries(): Record<string, DocumentSummary> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.mockSummaries);
    if (raw) {
      return JSON.parse(raw) as Record<string, DocumentSummary>;
    }
  } catch {
    // ignore storage corruption
  }
  localStorage.setItem(STORAGE_KEYS.mockSummaries, JSON.stringify(SEED_SUMMARIES));
  return { ...SEED_SUMMARIES };
}

function saveSummaries(summaries: Record<string, DocumentSummary>): void {
  localStorage.setItem(STORAGE_KEYS.mockSummaries, JSON.stringify(summaries));
}

function buildGeneratedSummary(doc: DocumentItem): DocumentSummary {
  const stylePrefix =
    doc.summaryStyle === 'bullet_points'
      ? 'Concise digest:'
      : doc.summaryStyle === 'detailed'
        ? 'Comprehensive analysis:'
        : 'Executive overview:';

  return {
    documentId: doc.id,
    executiveSummary: `${stylePrefix} "${doc.title}" (${doc.pageCount} pages) was extracted into ${doc.totalChunks} semantic chunks${
      doc.ocrApplied ? ' with OCR fallback enabled' : ''
    } and synthesized into structured insights, key findings, and recommended follow-up actions.`,
    keyTakeaways: [
      `Processed ${doc.totalChunks} document chunks across ${doc.pageCount} pages with zero unrecoverable errors.`,
      `Primary themes highlight operational efficiency, compliance alignment, and measurable deliverables.`,
      `Summarized using the "${doc.summaryStyle.replace('_', ' ')}" formatting profile.`,
    ],
    sections: [
      {
        heading: 'Introduction & Scope',
        pageRange: `pp. 1-${Math.max(2, Math.floor(doc.pageCount * 0.3))}`,
        content: `Establishes core objectives, baseline metrics, and stakeholder responsibilities outlined in ${doc.fileName}.`,
      },
      {
        heading: 'Core Findings & Architecture',
        pageRange: `pp. ${Math.max(3, Math.floor(doc.pageCount * 0.3) + 1)}-${Math.max(4, Math.floor(doc.pageCount * 0.75))}`,
        content:
          'Details technical constraints, risk mitigations, and performance benchmarks extracted from the central body of the PDF.',
      },
      {
        heading: 'Conclusions & Next Steps',
        pageRange: `pp. ${Math.max(5, Math.floor(doc.pageCount * 0.75) + 1)}-${doc.pageCount}`,
        content:
          'Synthesizes final recommendations, timeline milestones, and ownership assignments for immediate execution.',
      },
    ],
    actionItems: [
      `Review extracted findings from ${doc.title} with project stakeholders.`,
      'Export the Markdown summary or download the source PDF for archival.',
      'Verify highlighted action items against team sprint commitments.',
    ],
    topics: ['PDF Insights', 'AI Summary', doc.ocrApplied ? 'OCR Extracted' : 'Text Native'],
    modelUsed: 'docubrief-llm-v2',
    tokensUsed: doc.tokensUsed || doc.pageCount * 620,
    processingTimeSeconds: Number((doc.pageCount * 0.45 + 3.2).toFixed(1)),
    generatedAt: new Date().toISOString(),
  };
}

function advanceDocumentStage(doc: DocumentItem): DocumentItem {
  if (doc.status === 'completed' || doc.status === 'failed') {
    return doc;
  }

  const currentIdx = STAGE_SEQUENCE.findIndex((s) => s.stage === doc.status);
  const nextStep = STAGE_SEQUENCE[Math.min(currentIdx + 1, STAGE_SEQUENCE.length - 1)];

  if (scheduledFailureIds.has(doc.id) && nextStep.stage === 'summarizing') {
    scheduledFailureIds.delete(doc.id);
    return {
      ...doc,
      status: 'failed',
      progress: 68,
      stageLabel: 'AI summarization timed out',
      errorMessage:
        'Simulated transient worker interruption during AI aggregation. Use Retry to re-queue cleanly.',
      retryCount: doc.retryCount + 1,
      updatedAt: new Date().toISOString(),
    };
  }

  const updated: DocumentItem = {
    ...doc,
    status: nextStep.stage,
    progress: nextStep.progress,
    stageLabel: nextStep.label,
    chunksProcessed:
      nextStep.stage === 'completed'
        ? doc.totalChunks
        : Math.min(doc.totalChunks, Math.max(1, Math.round((nextStep.progress / 100) * doc.totalChunks))),
    tokensUsed:
      nextStep.stage === 'completed'
        ? doc.pageCount * 640
        : Math.round((nextStep.progress / 100) * doc.pageCount * 640),
    updatedAt: new Date().toISOString(),
    completedAt: nextStep.stage === 'completed' ? new Date().toISOString() : undefined,
  };

  if (updated.status === 'completed') {
    const summaries = loadSummaries();
    if (!summaries[updated.id]) {
      summaries[updated.id] = buildGeneratedSummary(updated);
      saveSummaries(summaries);
    }
  }

  return updated;
}

export const mockStore = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    await delay(350);
    if (!payload.email.includes('@') || payload.password.length < 6) {
      throw new Error('Please enter a valid email and a password of at least 6 characters.');
    }
    const storedRaw = localStorage.getItem(STORAGE_KEYS.user);
    const existing = storedRaw ? (JSON.parse(storedRaw) as User) : null;
    const user: User =
      existing && existing.email.toLowerCase() === payload.email.toLowerCase()
        ? existing
        : {
            ...DEFAULT_USER,
            email: payload.email.trim(),
            name:
              payload.email.toLowerCase() === DEFAULT_USER.email
                ? DEFAULT_USER.name
                : payload.email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          };

    return {
      token: `mock-jwt-${btoa(user.email).slice(0, 16)}`,
      user,
    };
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    await delay(400);
    if (!payload.name.trim()) throw new Error('Full name is required.');
    if (!payload.email.includes('@')) throw new Error('Please provide a valid email address.');
    if (payload.password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const user: User = {
      id: `usr_${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      organization: payload.organization?.trim() || 'Independent Workspace',
      role: 'Member',
      createdAt: new Date().toISOString(),
    };
    return {
      token: `mock-jwt-${Date.now()}`,
      user,
    };
  },

  async updateProfile(current: User, payload: UpdateProfilePayload): Promise<User> {
    await delay(280);
    return {
      ...current,
      name: payload.name.trim(),
      email: payload.email.trim(),
      organization: payload.organization?.trim(),
      avatarUrl: payload.avatarUrl,
    };
  },

  async changePassword(_payload: ChangePasswordPayload): Promise<void> {
    await delay(300);
  },

  async getDocuments(): Promise<DocumentItem[]> {
    await delay(220);
    const docs = loadDocs();
    return docs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getDocumentById(id: string): Promise<DocumentItem> {
    await delay(180);
    const docs = loadDocs();
    const found = docs.find((d) => d.id === id);
    if (!found) throw new Error('Document not found.');
    return found;
  },

  async getDocumentStatus(id: string): Promise<DocumentStatusResponse> {
    await delay(120);
    const docs = loadDocs();
    const idx = docs.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error('Document not found.');
    const advanced = advanceDocumentStage(docs[idx]);
    docs[idx] = advanced;
    saveDocs(docs);
    return {
      id: advanced.id,
      status: advanced.status,
      progress: advanced.progress,
      stageLabel: advanced.stageLabel,
      errorMessage: advanced.errorMessage,
      retryCount: advanced.retryCount,
      chunksProcessed: advanced.chunksProcessed,
      totalChunks: advanced.totalChunks,
      tokensUsed: advanced.tokensUsed,
      updatedAt: advanced.updatedAt,
      completedAt: advanced.completedAt,
    };
  },

  async uploadDocument(
    payload: UploadDocumentPayload,
    onProgress?: (percent: number) => void,
  ): Promise<DocumentItem> {
    const steps = [25, 55, 85, 100];
    for (const pct of steps) {
      await delay(160);
      onProgress?.(pct);
    }

    const id = `doc_${Date.now()}`;
    uploadedBlobStore.set(id, payload.file);
    if (payload.simulateFailure) {
      scheduledFailureIds.add(id);
    }

    const estimatedPages = Math.max(4, Math.min(80, Math.round(payload.file.size / 65000) || 8));
    const totalChunks = Math.max(3, Math.ceil(estimatedPages / 2));
    const now = new Date().toISOString();
    const cleanTitle =
      payload.title?.trim() ||
      payload.file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');

    const newDoc: DocumentItem = {
      id,
      title: cleanTitle,
      fileName: payload.file.name,
      fileSize: payload.file.size,
      pageCount: estimatedPages,
      status: 'queued',
      progress: 12,
      stageLabel: 'Queued in Celery worker pool',
      retryCount: 0,
      maxRetries: 3,
      ocrApplied: payload.ocrFallback,
      summaryStyle: payload.summaryStyle,
      tokensUsed: 0,
      chunksProcessed: 0,
      totalChunks,
      createdAt: now,
      updatedAt: now,
    };

    const docs = loadDocs();
    docs.unshift(newDoc);
    saveDocs(docs);
    return newDoc;
  },

  async retryDocument(id: string): Promise<DocumentItem> {
    await delay(250);
    const docs = loadDocs();
    const idx = docs.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error('Document not found.');
    const existing = docs[idx];
    const retried: DocumentItem = {
      ...existing,
      status: 'queued',
      progress: 15,
      stageLabel: 'Re-queued for idempotent retry',
      errorMessage: undefined,
      retryCount: existing.retryCount + 1,
      updatedAt: new Date().toISOString(),
    };
    docs[idx] = retried;
    saveDocs(docs);
    return retried;
  },

  async deleteDocument(id: string): Promise<void> {
    await delay(200);
    const docs = loadDocs().filter((d) => d.id !== id);
    saveDocs(docs);
    const summaries = loadSummaries();
    delete summaries[id];
    saveSummaries(summaries);
    uploadedBlobStore.delete(id);
  },

  async getSummary(documentId: string): Promise<DocumentSummary> {
    await delay(220);
    const summaries = loadSummaries();
    if (summaries[documentId]) {
      return summaries[documentId];
    }
    const docs = loadDocs();
    const doc = docs.find((d) => d.id === documentId);
    if (!doc) throw new Error('Document not found.');
    if (doc.status !== 'completed') {
      throw new Error('Summary is not available until processing completes.');
    }
    const generated = buildGeneratedSummary(doc);
    summaries[documentId] = generated;
    saveSummaries(summaries);
    return generated;
  },

  async regenerateSummary(documentId: string, style: SummaryStyle): Promise<DocumentSummary> {
    await delay(450);
    const docs = loadDocs();
    const idx = docs.findIndex((d) => d.id === documentId);
    if (idx === -1) throw new Error('Document not found.');
    docs[idx] = { ...docs[idx], summaryStyle: style, updatedAt: new Date().toISOString() };
    saveDocs(docs);
    const summaries = loadSummaries();
    const regenerated = buildGeneratedSummary(docs[idx]);
    summaries[documentId] = regenerated;
    saveSummaries(summaries);
    return regenerated;
  },

  async getDocumentPdfBlob(documentId: string): Promise<Blob> {
    await delay(150);
    const storedBlob = uploadedBlobStore.get(documentId);
    if (storedBlob) return storedBlob;

    const docs = loadDocs();
    const doc = docs.find((d) => d.id === documentId);
    if (!doc) throw new Error('Document PDF not found.');
    const summaries = loadSummaries();
    return createSamplePdfBlob(doc, summaries[documentId]);
  },

  async getDashboardStats(): Promise<DashboardStats> {
    await delay(180);
    const docs = loadDocs();
    return {
      totalDocuments: docs.length,
      completedDocuments: docs.filter((d) => d.status === 'completed').length,
      processingDocuments: docs.filter((d) =>
        ['queued', 'extracting', 'chunking', 'summarizing'].includes(d.status),
      ).length,
      failedDocuments: docs.filter((d) => d.status === 'failed').length,
      totalTokensUsed: docs.reduce((sum, d) => sum + d.tokensUsed, 0),
      totalPagesProcessed: docs
        .filter((d) => d.status === 'completed')
        .reduce((sum, d) => sum + d.pageCount, 0),
    };
  },

  async getSettings(): Promise<UserSettings> {
    await delay(120);
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      if (raw) return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
    } catch {
      // fallback
    }
    return { ...DEFAULT_SETTINGS };
  },

  async updateSettings(next: UserSettings): Promise<UserSettings> {
    await delay(200);
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(next));
    return next;
  },
};
