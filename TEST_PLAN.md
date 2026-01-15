# Test Plan: Batch Upload Feature

**Feature:** Admin users can now batch-upload up to 10 documents at once.

## What Would You Test?

**Requirements:** functional, edge cases, performance

### Functional Testing
- Upload exactly 1, 5, 10 documents (boundaries)
- Mix of supported file types (PDF, PNG, JPEG) in one batch
- All files process successfully and receive unique document IDs
- Individual file status tracking (each document has independent status)
- Batch upload progress indication (e.g., "3/10 files uploaded")
- Success/error messages display correctly per file or for the entire batch
- File list/queue shows before and during upload

### Edge Cases
- Upload 0 files (empty batch)
- Upload 11+ files (exceeds limit)
- Mixed valid/invalid files (some exceed size, some are wrong type)
- Duplicate filenames in same batch
- Very long filenames
- Network interruption during batch upload (partial upload handling)
- Browser refresh during batch upload

### Performance Testing
- Upload 10 files simultaneously (total ~50MB max)
- Upload time for full batch (should be reasonable, not timeout)
- UI responsiveness during batch upload (doesn't freeze)
- Memory usage with large batches
- Server load with concurrent batch uploads from multiple admin users
- Status polling performance for multiple documents

## How Would You Prioritize Testing Efforts?

**P0 (Critical - Test First)**
- Functional: Upload 1-10 files successfully
- Edge case: Validation (file type, size limits) per file
- Edge case: Exceeding 10 file limit
- Performance: Basic batch upload doesn't timeout

**P1 (High Priority)**
- Functional: Mixed file types in batch
- Functional: Individual file status tracking
- Edge case: Mixed valid/invalid files
- Edge case: Network interruption handling
- Performance: UI responsiveness during upload

**P2 (Medium Priority)**
- Functional: Batch progress indication
- Performance: Concurrent batch uploads

**P3 (Low Priority - Nice to Have)**
- Edge case: Duplicate filenames
- Edge case: Very long filenames
- Performance: Memory usage optimization
- Performance: Server load under stress

## What Risks Concern You Most?

**High Risk**
- **Data integrity**: Some files in batch succeed while others fail silently
- **User experience**: No clear feedback on which files failed/succeeded
- **Validation**: Invalid files not properly rejected, causing downstream issues
- **Performance**: Batch upload times out or freezes UI with large batches
- **Concurrency**: Multiple admins uploading batches simultaneously causes conflicts/errors

**Medium Risk**
- **Error handling**: Network issues mid-batch cause partial state (some files uploaded, some not)
- **Status tracking**: Document IDs duplicated or incorrect mapping to files
- **Storage**: Server/storage limits exceeded with concurrent batch uploads
- **File limits**: 10 file limit not enforced correctly, allowing more uploads

**Low Risk**
- **UI polish**: Progress indicators not perfectly accurate
- **Memory**: Minor memory leaks with large batches

**Exploratory Testing (Manual)**
- Initial exploration: Test batch upload UI/UX flow
- Ad-hoc scenarios: Try unexpected combinations (e.g., select different file types, mix file sizes)
- Visual verification: Progress indicators, error messages, file list display
- Real-world usage: Simulate actual admin workflow with realistic file sets
- Edge case discovery: Find unexpected behaviors not covered in test cases

## How Would You Approach Automation for This?

**Automation Strategy: Prioritize Critical Paths**

**API Tests (Jest)**
- POST with mixed 1, 5, 10 files → verify response structure and all document IDs unique
- POST with 11 files → verify 400 error
- POST with mixed valid/invalid files (e.g., 3 valid files <5MB + 2 invalid files >5MB + 1 wrong file type) → verify entire batch is rejected with error message (Note: Assuming batch-level validation - whole batch fails if any file is invalid, since requirements not specified)
- POST with files exceeding total size limit → verify error handling
- Status endpoint for multiple document IDs → verify parallel status checks work
- Concurrent batch uploads → verify no race conditions

**E2E Tests (Playwright)**
- Upload batch of 5 valid files → verify all succeed
- Upload 11 files → verify error/limit enforcement
- Upload mixed valid/invalid files → verify entire batch is rejected (Note: Assuming batch-level validation, matching API test assumption)
- Concurrent batch uploads → verify that UI doesn't degrade

**Test Data Needed**
- Test fixtures: 10+ valid files (mix of PDF, PNG, JPEG, < 5MB each)
- Invalid files: wrong types, > 5MB files, empty files
- Total batch size scenarios: ~50MB total (10 × 5MB files)

**Automation Approach**
- Reuse existing page objects (extend `UploadPage` with batch methods)
- Create batch upload helper functions in `test-helpers.ts`
- Parameterize tests for different batch sizes (1, 5, 10 files)
- Mock API responses for error scenarios to test UI handling

**Performance Automation with Locust (SLA-Based)**
- **SLA Targets**: Define SLAs (e.g., batch upload completes in <30s, API response <2s per file)
- **Locust Script**: Create `locustfile.py` that simulates batch uploads:
  - Simulate 1, 5, 10 file batch uploads
  - Measure response times per file and total batch time
  - Track success/failure rates
- **Load Scenarios**:
  - Ramp-up: 1 admin → 10 admins over 5 minutes
  - Sustained load: 5 concurrent admins uploading batches
  - Spike: 20 admins for 2 minutes
- **Assertions**: Fail test if:
  - Response time exceeds SLA threshold
  - Success rate drops below 95%
  - Error rate exceeds 5%
- **Reporting**: Generate HTML reports with response time percentiles (p50, p95, p99)
