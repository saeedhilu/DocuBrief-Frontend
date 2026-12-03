# DocuBrief Frontend

Modern React + TypeScript + Tailwind CSS frontend for **DocuBrief**, an AI-powered PDF document processing and summarization SaaS platform.

## Features

- **Authentication**: Sign in and registration screens with form validation, password visibility toggle, and demo credentials.
- **Dashboard**: Real-time KPI cards, failed job attention alerts, and recent documents with live background status polling.
- **Drag-and-Drop PDF Upload**: Client-side PDF type and size validation, upload progress indicator, summary style selector, and OCR fallback toggle.
- **Document Management**: Searchable, filterable document list (`All`, `Processing`, `Completed`, `Failed`), responsive desktop table + mobile cards, and delete confirmation modal.
- **Background Processing & Retries**: Multi-stage pipeline indicators (`Queued` → `Extracting` → `Chunking` → `Summarizing` → `Completed` / `Failed`) with idempotent job retry support.
- **AI Summary Viewer & PDF Download**: Split-screen PDF preview and structured AI summary (Executive Summary, Key Takeaways, Section Breakdown, Action Items), style regeneration, Markdown export, clipboard copy, and real PDF download.
- **Profile & Settings**: Workspace profile editor, AI summarization defaults, theme switcher (Light / Dark / System), and password management.

## Architecture

```text
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── __tests__/          # Vitest + React Testing Library suites
│   ├── components/
│   │   ├── data/           # EmptyState, ErrorState, LoadingSkeleton, StatsCard
│   │   ├── documents/      # DocumentTable, ProcessingPipelineBadge
│   │   ├── layout/         # Header, Sidebar, Layout
│   │   ├── pdf/            # DragAndDropArea, PdfViewer
│   │   ├── summary/        # SummaryPanel
│   │   └── ui/             # Badge, BrandLogo, Button, Card, Input, Modal, Select, ToastContainer
│   ├── context/            # AuthContext, ThemeContext, ToastContext
│   ├── hooks/              # usePolling, useToast
│   ├── pages/              # auth, dashboard, uploads, documents, summary, profile, settings
│   ├── services/           # api.ts + domain services (auth, document, summary, settings) + mockStore.ts
│   ├── types/              # TypeScript domain contracts
│   └── utils/              # Constants, formatters, PDF blob & Markdown generators
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## API Integration Strategy

All backend communication is isolated inside `src/services/`.

- By default (`VITE_USE_MOCK_API=true`), services delegate to `src/services/mockStore.ts`, which simulates asynchronous Celery stages, transient failures, retries, and PDF blob generation/downloads in browser storage.
- To connect to the Django REST backend, copy `.env.example` to `.env` and set:

```env
VITE_USE_MOCK_API=false
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Scripts

```bash
npm install         # Install dependencies
npm run dev         # Start Vite development server (port 3000)
npm run typecheck   # Run TypeScript type check
npm run build       # Typecheck and build production bundle
npm run test        # Run Vitest unit & component tests
```
