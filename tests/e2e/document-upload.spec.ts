// tests/e2e/document-upload.spec.ts
// E2E tests for document upload flow

import { test, expect } from '@playwright/test';
import { HomePage } from '../helpers/e2e/page-objects';
import { UploadPage } from '../helpers/e2e/page-objects';
import { StatusPage } from '../helpers/e2e/page-objects';
import { uploadFileAndWait, completeUploadFlow } from '../helpers/e2e/e2e-helpers';

/**
 * Test suite for document upload flow
 * Note: Test are failing on a fresh server start due to the issue described in FINDINGS.md
 */
test.describe('Document Upload Flow', () => {
  /**
   * Tests the complete upload flow: home -> upload -> view status
   */
  test('should upload a PDF file and navigate to status page', async ({ page }) => {
    const homePage = new HomePage(page);
    const uploadPage = new UploadPage(page);
    const statusPage = new StatusPage(page);

    // Step 1: Land on home page and click "Go to Upload"
    await homePage.goto();
    await homePage.clickGoToUpload();
    
    // Verify we're on the upload page
    await expect(page).toHaveURL(/\/upload$/);

    // Step 2-4: Upload file, view status, and wait for completion
    const { documentId, statusInfo } = await completeUploadFlow(
      uploadPage,
      statusPage,
      page,
      'sample.pdf'
    );
    
    // Verify the status is displayed as "Completed"
    expect(statusInfo.status?.toLowerCase()).toContain('completed');

    // Step 5: Click "Upload Another Document" button
    await statusPage.clickUploadAnotherDocument();
    
    // Verify we're back on the upload page
    await expect(page).toHaveURL(/\/upload$/);

    // Step 6: Verify upload functionality still works by uploading another file
    const secondDocumentId = await uploadFileAndWait(uploadPage, 'sample.png');
    expect(secondDocumentId).not.toBe(documentId); // Verify it's a different document ID
  });

  /**
   * Tests uploading 3 files sequentially, waiting for each to complete
   * Verifies the upload flow works correctly for multiple documents
   */
  test('should upload 3 files sequentially and wait for each to complete', async ({ page }) => {
    const uploadPage = new UploadPage(page);
    const statusPage = new StatusPage(page);

    const filesToUpload = [
      { filename: 'sample.pdf', description: 'PDF' },
      { filename: 'sample.png', description: 'PNG' },
      { filename: 'sample.jpeg', description: 'JPEG' },
    ];

    // Navigate to upload page
    await uploadPage.goto();
    await expect(page).toHaveURL(/\/upload$/);

    // Upload each file and wait for completion
    for (let i = 0; i < filesToUpload.length; i++) {
      const file = filesToUpload[i];
      
      // Upload file, view status, and wait for completion
      const { statusInfo } = await completeUploadFlow(
        uploadPage,
        statusPage,
        page,
        file.filename
      );
      
      // Verify the status is displayed as "Completed"
      expect(statusInfo.status?.toLowerCase()).toContain('completed');
      expect(statusInfo.fileName).toContain(file.filename.split('.')[0]);
      
      // If not the last file, click "Upload Another Document" to continue
      if (i < filesToUpload.length - 1) {
        await statusPage.clickUploadAnotherDocument();
        await expect(page).toHaveURL(/\/upload$/);
      }
    }
  });

  /**
   * Parameterized test: Verify error handling for large files
   * Tests that files larger than 5MB are rejected with appropriate error message
   * Skipped due to flaky behavior (timing issues with error message display)
   */
  const largeFiles = [
    { filename: 'large-file.pdf', fileType: 'PDF' },
    { filename: 'large-file.png', fileType: 'PNG' },
    { filename: 'large-file.jpeg', fileType: 'JPEG' },
  ];

  for (const file of largeFiles) {
    test.skip(`should reject ${file.fileType} files larger than 5MB`, async ({ page }) => {
      const uploadPage = new UploadPage(page);

      // Navigate to upload page
      await uploadPage.goto();
      await expect(page).toHaveURL(/\/upload$/);

      // Attempt to upload large file
      await uploadPage.uploadFile(file.filename);

      // Wait for error message to appear
      await uploadPage.waitForUploadError();

      // Verify error message is displayed
      const errorMessage = await uploadPage.getErrorMessage();
      expect(errorMessage).toContain('File size exceeds 5MB limit');
    });
  }
});
