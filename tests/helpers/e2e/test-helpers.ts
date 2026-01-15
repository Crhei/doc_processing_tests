// tests/helpers/e2e/test-helpers.ts
// Reusable test flow helpers for E2E tests

import { Page, expect } from '@playwright/test';
import { UploadPage } from './page-objects';
import { StatusPage } from './page-objects';

/**
 * Upload a file and wait for success
 * Returns the document ID
 */
export async function uploadFileAndWait(
  uploadPage: UploadPage,
  filename: string
): Promise<string> {
  await uploadPage.uploadFile(filename);
  await uploadPage.waitForUploadSuccess();
  return await uploadPage.extractDocumentId();
}

/**
 * Complete upload flow: upload file, view status, and wait for completion
 * Returns the document ID and status page for further assertions
 */
export async function completeUploadFlow(
  uploadPage: UploadPage,
  statusPage: StatusPage,
  page: Page,
  filename: string
): Promise<{ documentId: string; statusInfo: any }> {
  // Upload file and extract document ID
  const documentId = await uploadFileAndWait(uploadPage, filename);

  // Click "View Status" button
  await uploadPage.clickViewStatus();

  // Verify we're on the status page
  await expect(page).toHaveURL(new RegExp(`/status/${documentId}`));

  // Wait for status to become "completed"
  await statusPage.waitForStatus('completed');

  // Get status information
  const statusInfo = await statusPage.getDocumentInfo();

  return { documentId, statusInfo };
}
