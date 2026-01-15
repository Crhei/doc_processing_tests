# QA Engineer Take-Home Assessment

Welcome! This assessment is designed to evaluate your testing skills in a realistic scenario similar to the work you'd do at our company.

## Time Expectation
**3-4 hours total** - we respect your time and don't expect perfection. We want to see your approach, prioritization, and how you think about testing.

## The Scenario
You're testing a healthcare document processing portal that allows users to:
- Upload medical documents (PDFs, images)
- Check processing status
- View extracted information

The application has been recently developed and needs comprehensive testing before release.

## What's Provided
- A running Next.js application with upload and status endpoints
- Test framework setup (Playwright for E2E, Jest + Supertest for API)
- Some intentional bugs and edge cases for you to discover

## Your Tasks

### Part 1: Exploratory Testing (30-45 minutes)
Manually test the application and document your findings:

1. **Test the upload flow** - try various scenarios
2. **Identify 3-5 critical issues** or edge cases you discover
3. **Document your findings** in `FINDINGS.md` including:
   - What you tested
   - Issues found (with reproduction steps)
   - Severity assessment
   - Suggested fixes (optional)

### Part 2: Test Automation (2-2.5 hours)
Write automated tests for the most critical functionality:

1. **E2E Tests** (Playwright) - At least 2-3 key user flows
2. **API Tests** (Jest + Supertest) - At least 2-3 API scenarios
3. **Choose what to automate** based on your assessment of risk/value

**We're NOT looking for:**
- 100% test coverage
- Tests for every edge case
- Over-engineered solutions

**We ARE looking for:**
- Tests that would catch real bugs
- Clear, maintainable test code
- Good prioritization of what to test

### Part 3: Test Plan (30-45 minutes)
Create a brief test plan in `TEST_PLAN.md` for a new feature:

**New Feature:** Admin users can now batch-upload up to 10 documents at once.

Include:
- What would you test? (functional, edge cases, performance)
- How would you prioritize testing efforts?
- What risks concern you most?
- How would you approach automation for this?

**Keep it concise** - bullet points are fine, we want to understand your thinking.

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation
```bash
npm install
```
### Running the Application
```bash
npm run dev
# Application runs at http://localhost:3000
```

### Running Tests
```bash
# E2E tests
npm run test:e2e

# API tests
npm run test:api

# Run all tests
npm run test
```

## Test Framework Choice
We've provided Playwright and Jest, but **feel free to use what you're comfortable with**:
- Cypress instead of Playwright? Great!
- Different assertion library? Fine!
- Different test structure? Show us your approach!

Just update the README with setup instructions if you change things.

## Submission Guidelines

### What to Submit
1. Your test code (`tests/` directory)
2. `FINDINGS.md` with your exploratory testing results
3. `TEST_PLAN.md` with your test plan for the new feature
4. Updated `README.md` if you made setup changes
5. Any helper utilities or test patterns you created

### What We'll Evaluate
Using this rubric (provided for transparency):

**Technical Execution (40%)**
- Test reliability and quality (25%)
- Code organization and readability (15%)

**QA Judgment (35%)**
- Test prioritization and coverage decisions (20%)
- Bug identification and reporting (15%)

**Communication (25%)**
- Documentation clarity (15%)
- Strategic thinking in test plan (10%)

### Submission
Please submit via:
- GitHub repository (preferred)
- Zip file

## Questions?
If anything is unclear or you run into technical issues with the setup, please reach out to [your-email@company.com]. We want you to spend time on testing, not fighting with dependencies!

## Tips for Success
1. **Start with exploratory testing** - understanding the app will help you write better tests
2. **Don't aim for perfection** - show us your prioritization skills
3. **Document your thinking** - help us understand your decisions
4. **Focus on quality over quantity** - 3 excellent tests > 10 mediocre ones
5. **Use real-world judgment** - what would you actually test first if this were your job?

## Sample File Structure
```
tests/
├── e2e/
│   ├── document-upload.spec.ts
│   └── document-status.spec.ts
├── api/
│   ├── upload.test.ts
│   └── status.test.ts
├── helpers/
│   └── test-utils.ts
└── fixtures/
    ├── sample.pdf
    ├── sample.png
    └── large-file.pdf
FINDINGS.md
TEST_PLAN.md
README.md (this file)
```

## Technical Notes

### Known API Endpoints
- `POST /api/upload` - Upload a document
- `GET /api/status/:documentId` - Get document status

### Expected Document Formats
- PDF files (up to 5MB)
- PNG images (up to 5MB)
- JPEG images (up to 5MB)

### Test Data
Sample files are provided in `/tests/fixtures/`. Feel free to create additional test files as needed.

---

Good luck! We're excited to see your approach to testing. Remember, we're evaluating your thought process and testing skills, not looking for perfection.
```
