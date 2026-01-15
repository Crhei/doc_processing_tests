# Exploratory Testing Findings

## Overview
This document contains findings from exploratory testing of the document upload portal. Testing focused on the upload flow and status viewing functionality.

---

## Finding 1: View Status Returns "Document not found" After First Upload on Fresh Server Start

### What I Tested
Tested uploading a document immediately after starting the server and checking its status.

### Issue Description
After starting the server and uploading any document for the first time, the status endpoint always returns "Document not found" error, even though the upload appears to succeed and returns a document ID.

### Severity
**High** - This is a fundamental functionality issue that prevents users from viewing document status after the first upload on a fresh server start. The upload appears successful, but status checking fails, creating a broken user experience.

### Steps to Reproduce
1. Start the server: `npm run dev`
2. Navigate to http://localhost:3000/upload
3. Select and upload any file (e.g., `sample.pdf` from fixtures directory)
4. Click "Upload" button
5. Observe that upload appears successful and returns a document ID
6. Click "View Status" button or navigate to `/status/{documentId}`
7. Observe "Document not found" error message

### Expected Behavior
After successfully uploading a document, the status endpoint should return the document information (id, fileName, fileSize, status, uploadedAt) when queried with the returned document ID.

### Actual Behavior
- Upload endpoint returns success with a document ID
- Status endpoint returns 404 error with "Document not found" message

### Suggested Fix
Ensure document is stored in the in-memory Map before the upload response is sent

---

## Finding 2: Page Reload During Upload Causes State Loss

### What I Tested
Tested reloading the page during document upload and on the status view page.

### Issue Description
Reloading the page during document upload causes state loss - the selected file is lost and upload state resets with no clear error message. 

### Severity
**High** - Users may accidentally reload pages, causing confusion and lost progress.

### Steps to Reproduce
1. Navigate to http://localhost:3000/upload
2. Select a file and click "Upload"
3. While upload is in progress, reload the page
4. Observe that file selection is lost with no clear error message
5. Alternatively, upload a file, navigate to status page, then reload the status page
6. Observe "Document not found" error

### Expected Behavior
Application should handle reloads gracefully, either preventing state loss or displaying clear messaging about what happened.

### Actual Behavior
- Reloading during upload: File selection lost, state resets, no error message
- Reloading status page after server restart: "Document not found" error displayed

### Suggested Fix
- Implement state persistence to restore upload state after reload

---

## Finding 3: Upload Button Disabled When Selecting Same File After "Upload Another"

### What I Tested
Tested selecting the same file again after clicking "Upload Another" button.

### Issue Description
When clicking "Upload Another" button after a successful upload, then selecting the same file again, the Upload button remains disabled.

### Severity
**Medium** - This prevents users from uploading the same file again without reloading the page or selecting a different file first.

### Steps to Reproduce
1. Navigate to http://localhost:3000/upload
2. Select a file (e.g., `sample.pdf` from fixtures directory)
3. Click "Upload" button
4. Click "Upload Another" button
5. Select the same file again (e.g., `sample.pdf`)
6. Observe that the Upload button is disabled


### Expected Behavior
After clicking "Upload Another" button and selecting the same file the Upload button should be enabled.

### Actual Behavior
After clicking "Upload Another", the "Upload" button stays disabled when the same file is selected

### Suggested Fix
Reset the file input element's value after clicking "Upload Another" to allow the same file to be selected again:

---


## Finding 4: Flaky Error Display for Consecutive Large File Uploads

### What I Tested
Tested uploading files larger than 5MB to verify error handling and error message display.

### Issue Description
When uploading files larger than 5MB, the error message "File size exceeds 5MB limit" may not display consistently due to timing issues. The API correctly rejects large files, but the error message display in the UI is flaky/unreliable.

### Severity
**Medium** - Users attempting to upload large files may not see clear error feedback, causing confusion.

### Steps to Reproduce
1. Navigate to http://localhost:3000/upload
2. Select a large file one after another (> 5MB, e.g., `large-file.pdf`, `large-file.png`, or `large-file.jpeg` from fixtures directory)
3. Click "Upload"
4. Observe error message display timing - may not appear consistently

**Note:** This behavior can also be reproduced using the automated test. Run the test in `tests/e2e/document-upload.spec.ts` (currently skipped):
- Test: "should reject {fileType} files larger than 5MB"
- Location: Lines 104-122 in `tests/e2e/document-upload.spec.ts`
- To run: Remove `test.skip` and execute the test

### Expected Behavior
Error message "File size exceeds 5MB limit" should display reliably and consistently after attempting to upload a large file.

### Actual Behavior
The API correctly rejects files larger than 5MB (returns 400 status with error message), but the error message display in the UI is inconsistent - sometimes it appears, sometimes it doesn't, or appears after significant delay.

### Suggested Fix
- Investigate and fix timing issues in error message display
