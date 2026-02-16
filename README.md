Document Processing Portal

A Next.js application for uploading documents (PDFs and images), checking processing status, and viewing extracted information. The app exposes upload and status APIs and includes E2E and API test suites.

## Description

This portal lets users:
- Upload documents (PDF, PNG, JPEG up to 5MB)
- Check processing status by document ID
- View extracted information once processing is complete

The backend stores documents in memory and simulates processing. Test frameworks included: Playwright for E2E, Jest and Supertest for API tests.

## Setup Instructions

### Prerequisites

- **Node.js** 18 or later  
- **npm** (comes with Node.js)  
- **Git** (optional, for cloning)

### Installation

1. Clone or download the project and open a terminal in the project root.
2. Install dependencies:

```bash
npm install
```

### Running the Application

Start the development server:

```bash
npm run dev
```

The app is available at **http://localhost:3000**.

### Running Tests

- **E2E tests** (Playwright; start the app first or use the config that starts it):

```bash
npm run test:e2e
```

- **API tests** (Jest + Supertest):

```bash
npm run test:api
```

- **All tests**:

```bash
npm run test
```

## Technical Notes

### API Endpoints

- `POST /api/upload` — Upload a document (multipart form).
- `GET /api/status/:documentId` — Get document status and extracted info.

### Supported Document Formats

- PDF, PNG, JPEG (each file up to 5MB).

### Test Data

Sample files are in `tests/fixtures/` (e.g. `sample.pdf`, `sample.png`). Use them for E2E and API tests or add your own.

### Project Structure

```
tests/
├── e2e/
│   └── document-upload.spec.ts
├── api/
│   ├── upload.test.ts
│   └── status.test.ts
├── helpers/
│   ├── e2e/
│   │   ├── page-objects.ts
│   │   └── e2e-helpers.ts
│   └── api/
│       ├── assertion-helpers.ts
│       ├── api-helpers.ts
│       └── constants.ts
└── fixtures/
    ├── sample.pdf
    ├── sample.png
    └── large-file.pdf
FINDINGS.md      # Exploratory testing findings
TEST_PLAN.md     # Test plan for batch upload feature
```
