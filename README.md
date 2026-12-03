# DocuBrief

**AI-powered document processing and summarization platform.**

DocuBrief is a full-stack application that transforms PDF documents into structured, AI-generated summaries through an asynchronous processing pipeline.

Users can upload documents, track processing progress, and retrieve generated summaries without keeping an HTTP request open while expensive document extraction and AI operations execute.

The project focuses on building a reliable, scalable document-processing system using Django, PostgreSQL, Redis, Celery, and React.

> **Project status:** Under active development.

---

## Features

### Document Management
- Secure PDF document uploads.
- User-scoped document ownership and access control.
- Document metadata and processing status tracking.
- Validation of uploaded files.

### Asynchronous Processing
- Background processing using Celery.
- Redis-backed task queue.
- Non-blocking document processing.
- Processing status and progress tracking.
- Automatic retry handling for transient failures.

### PDF Processing
- Text extraction using PyMuPDF.
- OCR fallback for scanned documents.
- Chunk-based processing for large documents.
- Structured extraction pipeline.

### AI Summarization
- Integration with external AI APIs.
- Chunk-based summarization.
- Aggregation of summaries into a final result.
- API rate-limit handling.
- Exponential backoff and jitter.
- Token usage tracking.

### Reliability and Data Integrity
- Idempotent task execution.
- Transaction-safe processing workflows.
- Database-backed processing state.
- User-level data isolation.
- Handling of partial failures and retries.

---

## Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Django REST API]
    B --> C[(PostgreSQL)]
    B --> D[Redis Queue]
    D --> E[Celery Worker]
    E --> F[PDF Extraction]
    F --> G[Text Chunking]
    G --> H[AI Processing]
    H --> I[Summary Aggregation]
    I --> C
    C --> B
    B --> A
```

### Document Processing Workflow

1. A user uploads a PDF through the React frontend.
2. Django validates the request and stores the document.
3. Document metadata and processing state are persisted in PostgreSQL.
4. A background task is scheduled through Celery.
5. The worker extracts document text using PyMuPDF.
6. OCR is used when scanned pages require text recognition.
7. Extracted content is divided into manageable chunks.
8. Chunks are processed through an external AI API.
9. Individual results are aggregated into a final summary.
10. The processing status and generated summary are persisted.
11. The frontend retrieves the completed result.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Backend | Python, Django |
| API | Django REST Framework |
| Database | PostgreSQL |
| Task Queue | Celery |
| Message Broker | Redis |
| PDF Extraction | PyMuPDF |
| OCR | Tesseract (planned/configurable) |
| AI Integration | External AI API |
| Version Control | Git, GitHub |

---

## Repository Structure

```text
docubrief/
│
├── backend/
│   ├── config/
│   ├── apps/
│   │   ├── users/
│   │   ├── documents/
│   │   ├── processing/
│   │   └── summaries/
│   ├── requirements/
│   ├── manage.py
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── docs/
│   ├── architecture.md
│   └── api.md
│
├── .github/
│   └── workflows/
│
├── .gitignore
├── README.md
└── LICENSE
```

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js (LTS)
- PostgreSQL
- Redis
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/docubrief.git
cd docubrief
```

### 2. Backend setup

```bash
cd backend

python -m venv venv
```

Activate the environment:

**Windows:**

```bash
venv\Scripts\activate
```

**Linux/macOS:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements/development.txt
```

Configure environment variables using `.env.example`.

Run migrations:

```bash
python manage.py migrate
```

Start the development server:

```bash
python manage.py runserver
```

### 3. Start Redis

Ensure Redis is running and accessible using the configured Redis connection URL.

### 4. Start Celery worker

From the backend directory:

```bash
celery -A config worker -l INFO
```

The Celery application path may be adjusted to match the actual project configuration.

### 5. Frontend setup

```bash
cd frontend

npm install
npm run dev
```

---

## Engineering Considerations

DocuBrief is designed around several important backend engineering principles:

- **Idempotency:** Retried background tasks should not create duplicate processing results.
- **Concurrency control:** Database constraints and transactional operations protect against conflicting updates.
- **Retry safety:** Transient AI API failures are handled using bounded retries, exponential backoff, jitter, and provider-supplied retry guidance.
- **Rate limiting:** External API usage is controlled to avoid unnecessary failures and resource consumption.
- **Data isolation:** Users can access only their own documents and generated summaries.
- **Scalability:** Background workers can be scaled independently of API servers.
- **Consistency:** PostgreSQL remains the source of truth for document and processing states.

---

## Roadmap

- [ ] Authentication and user management
- [ ] PDF upload and validation
- [ ] Asynchronous processing pipeline
- [ ] PDF text extraction
- [ ] OCR support
- [ ] Chunk-based AI summarization
- [ ] AI API rate-limit management
- [ ] Processing progress tracking
- [ ] Token usage analytics
- [ ] Automated tests
- [ ] CI/CD pipeline
- [ ] Production deployment

---

## Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Add relevant tests.
5. Submit a pull request.

---

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

**DocuBrief — Turning documents into meaningful insights.**
